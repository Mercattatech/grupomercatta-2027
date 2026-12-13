import { projectId } from './supabase/info';
import { getAuthHeaders, getUploadHeaders } from './apiHeaders';

interface LocalStorageService {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string;
  imageFileName?: string;
}

export async function migrateServicesToBackend() {
  try {
    console.log('🔄 Verificando migração de serviços...');
    
    // Verificar se já migrou
    const migrated = localStorage.getItem('services-migrated-to-backend');
    if (migrated === 'true') {
      console.log('✅ Serviços já foram migrados anteriormente');
      return { success: true, migrated: false };
    }

    // Buscar serviços do localStorage
    const localServices = localStorage.getItem('mercatta-services');
    if (!localServices) {
      console.log('ℹ️ Nenhum serviço no localStorage para migrar');
      localStorage.setItem('services-migrated-to-backend', 'true');
      return { success: true, migrated: false };
    }

    const services: LocalStorageService[] = JSON.parse(localServices);
    
    if (services.length === 0) {
      console.log('ℹ️ Nenhum serviço no localStorage para migrar');
      localStorage.setItem('services-migrated-to-backend', 'true');
      return { success: true, migrated: false };
    }

    console.log(`📦 Encontrados ${services.length} serviços para migrar`);

    const token = localStorage.getItem('admin_token');
    if (!token) {
      console.log('⚠️ Sem token de autenticação, não é possível migrar');
      return { success: false, error: 'No auth token' };
    }

    const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

    // Migrar cada serviço
    let successCount = 0;
    for (const service of services) {
      try {
        console.log(`  ➡️ Migrando: ${service.name}`);
        
        const payload = {
          name: service.name,
          desc: service.desc,
          imageUrl: service.imageUrl || '',
          imageFileName: service.imageFileName || '',
          status: 'active'
        };

        const response = await fetch(`${API_URL}/services`, {
          method: 'POST',
          headers: getAuthHeaders(token),
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          console.log(`  ✅ ${service.name} migrado com sucesso`);
          successCount++;
        } else {
          console.error(`  ❌ Erro ao migrar ${service.name}:`, await response.text());
        }
      } catch (error) {
        console.error(`  ❌ Erro ao migrar ${service.name}:`, error);
      }
    }

    // Marcar como migrado
    localStorage.setItem('services-migrated-to-backend', 'true');
    
    console.log(`✅ Migração concluída: ${successCount}/${services.length} serviços`);
    
    return { success: true, migrated: true, total: services.length, successCount: successCount };
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    return { success: false, error };
  }
}