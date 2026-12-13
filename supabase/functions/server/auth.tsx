import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";

const ADMIN_KEY = "admin_user";
const DEFAULT_PASSWORD = "Mercatta@2026";

// Hash simples para senha (em produção, use bcrypt ou similar)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Inicializar admin padrão se não existir
export async function initializeAdmin() {
  try {
    const existingAdmin = await kv.get(ADMIN_KEY);
    if (!existingAdmin) {
      const hashedPassword = await hashPassword(DEFAULT_PASSWORD);
      await kv.set(ADMIN_KEY, {
        email: "admin@mercatta.com.br",
        password: hashedPassword,
        createdAt: new Date().toISOString()
      });
      console.log("Admin padrão criado: admin@mercatta.com.br / Mercatta@2026");
    }
  } catch (error) {
    console.error("Erro ao inicializar admin:", error);
  }
}

// Login
export async function login(c: Context) {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }

    const admin = await kv.get(ADMIN_KEY);
    if (!admin) {
      return c.json({ error: "Credenciais inválidas" }, 401);
    }

    const hashedPassword = await hashPassword(password);
    
    if (admin.email === email && admin.password === hashedPassword) {
      // Gerar token simples (em produção, use JWT)
      const token = await hashPassword(`${email}${Date.now()}`);
      
      // Salvar sessão
      await kv.set(`session_${token}`, {
        email,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h
      });

      return c.json({ 
        success: true, 
        token,
        email: admin.email
      });
    }

    return c.json({ error: "Credenciais inválidas" }, 401);
  } catch (error) {
    console.error("Erro no login:", error);
    return c.json({ error: "Erro ao fazer login" }, 500);
  }
}

// Verificar autenticação
export async function verifyAuth(c: Context): Promise<boolean> {
  try {
    const authHeader = c.req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return false;
    }

    const token = authHeader.split(" ")[1];
    const session = await kv.get(`session_${token}`);

    if (!session) {
      return false;
    }

    // Verificar expiração
    if (new Date(session.expiresAt) < new Date()) {
      await kv.del(`session_${token}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Erro ao verificar autenticação:", error);
    return false;
  }
}

// Middleware de autenticação
export async function requireAuth(c: Context, next: () => Promise<void>) {
  const isAuthenticated = await verifyAuth(c);
  
  if (!isAuthenticated) {
    return c.json({ error: "Não autenticado" }, 401);
  }

  await next();
}

// Logout
export async function logout(c: Context) {
  try {
    const authHeader = c.req.header("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      await kv.del(`session_${token}`);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro no logout:", error);
    return c.json({ error: "Erro ao fazer logout" }, 500);
  }
}

// Alterar senha
export async function changePassword(c: Context) {
  try {
    const { currentPassword, newPassword } = await c.req.json();
    
    if (!currentPassword || !newPassword) {
      return c.json({ error: "Senhas são obrigatórias" }, 400);
    }

    const admin = await kv.get(ADMIN_KEY);
    if (!admin) {
      return c.json({ error: "Admin não encontrado" }, 404);
    }

    const hashedCurrentPassword = await hashPassword(currentPassword);
    
    if (admin.password !== hashedCurrentPassword) {
      return c.json({ error: "Senha atual incorreta" }, 401);
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await kv.set(ADMIN_KEY, {
      ...admin,
      password: hashedNewPassword,
      updatedAt: new Date().toISOString()
    });

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao alterar senha:", error);
    return c.json({ error: "Erro ao alterar senha" }, 500);
  }
}

// Recuperar senha (enviar email - simulado)
export async function resetPassword(c: Context) {
  try {
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: "Email é obrigatório" }, 400);
    }

    const admin = await kv.get(ADMIN_KEY);
    if (!admin || admin.email !== email) {
      // Por segurança, retornar sucesso mesmo se email não existir
      return c.json({ 
        success: true, 
        message: "Se o email estiver cadastrado, você receberá instruções de recuperação"
      });
    }

    // Gerar token de recuperação
    const resetToken = await hashPassword(`${email}${Date.now()}reset`);
    
    // Salvar token (válido por 1 hora)
    await kv.set(`reset_${resetToken}`, {
      email,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    });

    // Em produção, enviaria email aqui
    console.log(`Token de recuperação: ${resetToken}`);

    return c.json({ 
      success: true, 
      message: "Se o email estiver cadastrado, você receberá instruções de recuperação",
      // REMOVER EM PRODUÇÃO - apenas para desenvolvimento
      resetToken
    });
  } catch (error) {
    console.error("Erro ao recuperar senha:", error);
    return c.json({ error: "Erro ao recuperar senha" }, 500);
  }
}

// Confirmar reset de senha
export async function confirmReset(c: Context) {
  try {
    const { token, newPassword } = await c.req.json();
    
    if (!token || !newPassword) {
      return c.json({ error: "Token e nova senha são obrigatórios" }, 400);
    }

    const resetData = await kv.get(`reset_${token}`);
    if (!resetData) {
      return c.json({ error: "Token inválido ou expirado" }, 401);
    }

    // Verificar expiração
    if (new Date(resetData.expiresAt) < new Date()) {
      await kv.del(`reset_${token}`);
      return c.json({ error: "Token expirado" }, 401);
    }

    const admin = await kv.get(ADMIN_KEY);
    if (!admin || admin.email !== resetData.email) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await kv.set(ADMIN_KEY, {
      ...admin,
      password: hashedNewPassword,
      updatedAt: new Date().toISOString()
    });

    // Remover token usado
    await kv.del(`reset_${token}`);

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao confirmar reset de senha:", error);
    return c.json({ error: "Erro ao confirmar reset de senha" }, 500);
  }
}
