import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";

const USERS_PREFIX = "user_";
const DEFAULT_ADMIN_EMAIL = "admin@grupomercatta.com.br";
const DEFAULT_PASSWORD = "mercatta2026";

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
    console.log('🔧 Initializing admin...');
    const adminKey = `${USERS_PREFIX}${DEFAULT_ADMIN_EMAIL}`;
    console.log(`🔧 Admin key: ${adminKey}`);
    
    const existingAdmin = await kv.get(adminKey);
    
    if (!existingAdmin) {
      console.log('🔧 Admin not found, creating...');
      const hashedPassword = await hashPassword(DEFAULT_PASSWORD);
      console.log(`🔧 Hashed password: ${hashedPassword.substring(0, 20)}...`);
      
      await kv.set(adminKey, {
        email: DEFAULT_ADMIN_EMAIL,
        password: hashedPassword,
        role: "admin",
        createdAt: new Date().toISOString()
      });
      console.log(`✅ Admin padrão criado: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_PASSWORD}`);
    } else {
      console.log(`✅ Admin já existe: ${DEFAULT_ADMIN_EMAIL}`);
      console.log(`   Password hash: ${existingAdmin.password?.substring(0, 20)}...`);
    }
  } catch (error) {
    console.error("❌ Erro ao inicializar admin:", error);
    // Não lançar erro - apenas logar e continuar
    // A tabela pode não existir ainda, será criada quando necessário
  }
}

// Login
export async function login(c: Context) {
  try {
    const { email, password } = await c.req.json();
    
    console.log(`🔐 Login attempt for: ${email}`);
    
    if (!email || !password) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }

    const user = await kv.get(`${USERS_PREFIX}${email}`);
    if (!user) {
      console.log(`❌ User not found: ${email}`);
      return c.json({ error: "Credenciais inválidas" }, 401);
    }

    const hashedPassword = await hashPassword(password);
    
    console.log(`🔍 Comparing passwords for ${email}`);
    console.log(`   Stored hash: ${user.password.substring(0, 20)}...`);
    console.log(`   Input hash:  ${hashedPassword.substring(0, 20)}...`);
    
    if (user.password === hashedPassword) {
      // Gerar token simples (em produção, use JWT)
      const token = await hashPassword(`${email}${Date.now()}`);
      
      // Salvar sessão
      await kv.set(`session_${token}`, {
        email,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h
      });

      console.log(`✅ Login successful for: ${email}`);

      return c.json({ 
        success: true, 
        token,
        email: user.email
      });
    }

    console.log(`❌ Invalid password for: ${email}`);
    return c.json({ error: "Credenciais inválidas" }, 401);
  } catch (error) {
    console.error("❌ Erro no login:", error);
    return c.json({ error: "Erro ao fazer login" }, 500);
  }
}

// Verificar autenticação
export async function verifyAuth(c: Context): Promise<boolean> {
  try {
    // IMPORTANTE: Usar header customizado X-Auth-Token para evitar conflito com validação JWT do Supabase
    const authHeader = c.req.header("X-Auth-Token");
    console.log(`🔍 Verify Auth - X-Auth-Token Header: ${authHeader ? authHeader.substring(0, 30) + '...' : 'NOT FOUND'}`);
    
    if (!authHeader) {
      console.log(`❌ Verify Auth - Missing X-Auth-Token header`);
      return false;
    }

    // O token já vem puro (sem "Bearer "), então usamos direto
    const token = authHeader.trim();
    console.log(`🔍 Verify Auth - Extracted Token: ${token.substring(0, 20)}...`);
    console.log(`🔍 Verify Auth - Looking for key: session_${token.substring(0, 20)}...`);
    
    const session = await kv.get(`session_${token}`);
    console.log(`🔍 Verify Auth - Session result:`, session ? 'FOUND' : 'NOT FOUND');
    
    if (!session) {
      console.log(`❌ Verify Auth - Session not found in KV store`);
      return false;
    }

    console.log(`🔍 Verify Auth - Session found for: ${session.email}, expires: ${session.expiresAt}`);

    // Verificar expiração
    if (new Date(session.expiresAt) < new Date()) {
      console.log(`❌ Verify Auth - Session expired`);
      await kv.del(`session_${token}`);
      return false;
    }

    console.log(`✅ Verify Auth - Authenticated: ${session.email}`);
    return true;
  } catch (error) {
    console.error("❌ Erro ao verificar autenticação:", error);
    return false;
  }
}

// Middleware de autenticação
export async function requireAuth(c: Context, next: () => Promise<void>) {
  const isAuthenticated = await verifyAuth(c);
  
  if (!isAuthenticated) {
    console.log(`❌ Require Auth - Access denied`);
    return c.json({ error: "Não autenticado" }, 401);
  }

  console.log(`✅ Require Auth - Access granted`);
  await next();
}

// Logout
export async function logout(c: Context) {
  try {
    const authHeader = c.req.header("X-Auth-Token");
    if (authHeader) {
      const token = authHeader.trim();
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

    const user = await kv.get(`${USERS_PREFIX}${c.req.header("email")}`);
    if (!user) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const hashedCurrentPassword = await hashPassword(currentPassword);
    
    if (user.password !== hashedCurrentPassword) {
      return c.json({ error: "Senha atual incorreta" }, 401);
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await kv.set(`${USERS_PREFIX}${user.email}`, {
      ...user,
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

    const user = await kv.get(`${USERS_PREFIX}${email}`);
    if (!user) {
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

    const user = await kv.get(`${USERS_PREFIX}${resetData.email}`);
    if (!user) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await kv.set(`${USERS_PREFIX}${user.email}`, {
      ...user,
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

// ============ USER MANAGEMENT ============

// Listar todos os usuários
export async function listUsers(c: Context) {
  try {
    const users = await kv.getByPrefix(USERS_PREFIX);
    
    // Remover senhas do retorno
    const sanitizedUsers = users.map(user => ({
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));

    return c.json({ users: sanitizedUsers });
  } catch (error) {
    console.error("Erro ao listar usuários:", error);
    return c.json({ error: "Erro ao listar usuários" }, 500);
  }
}

// Criar novo usuário
export async function createUser(c: Context) {
  try {
    const { email, password, role } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }

    // Verificar se usuário já existe
    const existingUser = await kv.get(`${USERS_PREFIX}${email}`);
    if (existingUser) {
      return c.json({ error: "Usuário já existe" }, 409);
    }

    const hashedPassword = await hashPassword(password);
    const newUser = {
      email,
      password: hashedPassword,
      role: role || "admin",
      createdAt: new Date().toISOString()
    };

    await kv.set(`${USERS_PREFIX}${email}`, newUser);

    return c.json({ 
      success: true,
      user: {
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
    return c.json({ error: "Erro ao criar usuário" }, 500);
  }
}

// Deletar usuário
export async function deleteUser(c: Context) {
  try {
    const email = c.req.param("email");
    
    if (!email) {
      return c.json({ error: "Email é obrigatório" }, 400);
    }

    // Não permitir deletar o admin padrão
    if (email === DEFAULT_ADMIN_EMAIL) {
      return c.json({ error: "Não é possível deletar o administrador padrão" }, 403);
    }

    const user = await kv.get(`${USERS_PREFIX}${email}`);
    if (!user) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    await kv.del(`${USERS_PREFIX}${email}`);

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar usuário:", error);
    return c.json({ error: "Erro ao deletar usuário" }, 500);
  }
}

// Resetar senha de um usuário
export async function adminResetPassword(c: Context) {
  try {
    const { email, newPassword } = await c.req.json();
    
    if (!email || !newPassword) {
      return c.json({ error: "Email e nova senha são obrigatórios" }, 400);
    }

    const user = await kv.get(`${USERS_PREFIX}${email}`);
    if (!user) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await kv.set(`${USERS_PREFIX}${email}`, {
      ...user,
      password: hashedNewPassword,
      updatedAt: new Date().toISOString()
    });

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao resetar senha do usuário:", error);
    return c.json({ error: "Erro ao resetar senha do usuário" }, 500);
  }
}