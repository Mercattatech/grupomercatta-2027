import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const SERVICES_PREFIX = 'service_';
const BUCKET_NAME = 'make-176c04f1-services';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

export interface Service {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string;
  imageFileName?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// Listar todos os serviços (protegido)
export async function getAllServices(c: Context) {
  try {
    console.log('📋 Buscando todos os serviços...');
    
    const services = await kv.getByPrefix(SERVICES_PREFIX);
    
    // Ordenar por data de criação (mais recentes primeiro)
    services.sort((a: Service, b: Service) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    console.log(`✅ Retornando ${services.length} serviços`);

    return c.json({ success: true, services });
  } catch (error) {
    console.error("Erro ao buscar serviços:", error);
    return c.json({ error: "Erro ao buscar serviços" }, 500);
  }
}

// Criar serviço
export async function createService(c: Context) {
  try {
    const body = await c.req.json();
    console.log('📝 Criando serviço:', body);

    const { name, desc, imageUrl, imageFileName } = body;

    if (!name || !desc) {
      return c.json({ error: "Nome e descrição são obrigatórios" }, 400);
    }

    const id = Date.now().toString();
    const service: Service = {
      id,
      name,
      desc,
      imageUrl: imageUrl || '',
      imageFileName: imageFileName || '',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`${SERVICES_PREFIX}${id}`, service);

    console.log('✅ Serviço criado:', { id, name });

    return c.json({ success: true, service });
  } catch (error) {
    console.error("Erro ao criar serviço:", error);
    return c.json({ error: "Erro ao criar serviço" }, 500);
  }
}

// Atualizar serviço
export async function updateService(c: Context) {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    console.log('✏️ Atualizando serviço:', { id, body });

    const existingService = await kv.get(`${SERVICES_PREFIX}${id}`);

    if (!existingService) {
      return c.json({ error: "Serviço não encontrado" }, 404);
    }

    const updatedService: Service = {
      ...existingService,
      ...body,
      id, // Manter o ID original
      updatedAt: new Date().toISOString()
    };

    await kv.set(`${SERVICES_PREFIX}${id}`, updatedService);

    console.log('✅ Serviço atualizado:', { id, name: updatedService.name });

    return c.json({ success: true, service: updatedService });
  } catch (error) {
    console.error("Erro ao atualizar serviço:", error);
    return c.json({ error: "Erro ao atualizar serviço" }, 500);
  }
}

// Deletar serviço
export async function deleteService(c: Context) {
  try {
    const id = c.req.param('id');
    const service = await kv.get(`${SERVICES_PREFIX}${id}`);

    if (!service) {
      return c.json({ error: "Serviço não encontrado" }, 404);
    }

    await kv.del(`${SERVICES_PREFIX}${id}`);

    console.log('🗑️ Serviço deletado:', { id, name: service.name });

    return c.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar serviço:", error);
    return c.json({ error: "Erro ao deletar serviço" }, 500);
  }
}

// Endpoint público - apenas serviços ativos
export async function getPublicServices(c: Context) {
  try {
    console.log('🌐 [PUBLIC] Buscando serviços públicos...');
    console.log('🔓 [PUBLIC] Rota pública - NÃO REQUER AUTENTICAÇÃO');
    
    const services = await kv.getByPrefix(SERVICES_PREFIX);
    console.log(`📊 Total de serviços no banco: ${services.length}`);

    // Filtrar apenas serviços ativos
    const publicServices = services.filter((service: Service) => {
      const isActive = service.status === 'active';
      console.log(`  - ${service.name}: Active=${isActive}`);
      return isActive;
    });

    // Ordenar por data de criação
    publicServices.sort((a: Service, b: Service) => {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    console.log(`✅ Retornando ${publicServices.length} serviços públicos`);

    return c.json({ success: true, services: publicServices });
  } catch (error) {
    console.error("❌ Erro ao buscar serviços públicos:", error);
    return c.json({ error: "Erro ao buscar serviços" }, 500);
  }
}

// Upload de imagem de serviço
export async function uploadServiceImage(c: Context) {
  try {
    console.log('📤 Upload de imagem de serviço iniciado');

    const formData = await c.req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return c.json({ error: "Nenhum arquivo enviado" }, 400);
    }

    console.log('📁 Arquivo recebido:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      return c.json({ error: "Apenas imagens são permitidas" }, 400);
    }

    // Validar tamanho (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return c.json({ error: "Arquivo muito grande. Máximo 5MB" }, 400);
    }

    // Gerar nome único
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const fileName = `service-${timestamp}.${extension}`;
    const filePath = `${fileName}`;

    console.log('💾 Salvando no bucket:', { bucket: BUCKET_NAME, filePath });

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Upload para Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true
      });

    if (error) {
      console.error('❌ Erro no upload:', error);
      throw error;
    }

    console.log('✅ Upload concluído:', data);

    // Gerar URL pública assinada (válida por 1 ano)
    const { data: signedUrlData } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(filePath, 31536000); // 1 ano em segundos

    const imageUrl = signedUrlData?.signedUrl || '';

    console.log('✅ URL gerada:', imageUrl);

    return c.json({ 
      success: true, 
      url: imageUrl,
      fileName: fileName
    });

  } catch (error) {
    console.error("❌ Erro no upload de imagem:", error);
    return c.json({ error: "Erro ao fazer upload da imagem" }, 500);
  }
}
