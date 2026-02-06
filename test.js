const http = require('http');

const BASE_URL = 'http://localhost:3000';
let createdTaskId = null;

// Helper para hacer requests HTTP
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        data: JSON.parse(body)
                    });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

// Test runner
async function runTests() {
    console.log('🧪 Iniciando tests de API de Tareas...\n');
    
    let passed = 0;
    let failed = 0;

    try {
        // Test 1: GET /tasks (lista vacía inicial)
        console.log('Test 1: GET /tasks - Obtener todas las tareas');
        const listResult = await request('GET', '/tasks');
        if (listResult.status === 200 && Array.isArray(listResult.data.data)) {
            console.log('  ✅ PASS - Status 200 y devuelve array');
            passed++;
        } else {
            console.log('  ❌ FAIL - Respuesta inesperada');
            failed++;
        }

        // Test 2: POST /tasks (crear tarea)
        console.log('\nTest 2: POST /tasks - Crear nueva tarea');
        const createResult = await request('POST', '/tasks', {
            title: 'Tarea de prueba',
            description: 'Descripción de prueba',
            status: 'pending'
        });
        if (createResult.status === 201 && createResult.data.data.id) {
            console.log('  ✅ PASS - Tarea creada con ID');
            createdTaskId = createResult.data.data.id;
            passed++;
        } else {
            console.log('  ❌ FAIL - No se pudo crear la tarea');
            failed++;
        }

        // Test 3: GET /tasks/:id (obtener tarea específica)
        console.log('\nTest 3: GET /tasks/:id - Obtener tarea específica');
        if (createdTaskId) {
            const getResult = await request('GET', `/tasks/${createdTaskId}`);
            if (getResult.status === 200 && getResult.data.data.id === createdTaskId) {
                console.log('  ✅ PASS - Tarea obtenida correctamente');
                passed++;
            } else {
                console.log('  ❌ FAIL - No se pudo obtener la tarea');
                failed++;
            }
        } else {
            console.log('  ⏭️ SKIP - No hay ID de tarea creada');
        }

        // Test 4: PUT /tasks/:id (actualizar tarea)
        console.log('\nTest 4: PUT /tasks/:id - Actualizar tarea');
        if (createdTaskId) {
            const updateResult = await request('PUT', `/tasks/${createdTaskId}`, {
                title: 'Tarea actualizada',
                status: 'completed'
            });
            if (updateResult.status === 200 && updateResult.data.data.title === 'Tarea actualizada') {
                console.log('  ✅ PASS - Tarea actualizada correctamente');
                passed++;
            } else {
                console.log('  ❌ FAIL - No se pudo actualizar la tarea');
                failed++;
            }
        } else {
            console.log('  ⏭️ SKIP - No hay ID de tarea creada');
        }

        // Test 5: GET /tasks (verificar tarea en lista)
        console.log('\nTest 5: GET /tasks - Verificar tarea en lista');
        const listAfterCreate = await request('GET', '/tasks');
        if (listAfterCreate.status === 200 && listAfterCreate.data.count >= 1) {
            console.log('  ✅ PASS - Lista contiene al menos 1 tarea');
            passed++;
        } else {
            console.log('  ❌ FAIL - Lista vacía o error');
            failed++;
        }

        // Test 6: DELETE /tasks/:id (eliminar tarea)
        console.log('\nTest 6: DELETE /tasks/:id - Eliminar tarea');
        if (createdTaskId) {
            const deleteResult = await request('DELETE', `/tasks/${createdTaskId}`);
            if (deleteResult.status === 200) {
                console.log('  ✅ PASS - Tarea eliminada correctamente');
                passed++;
            } else {
                console.log('  ❌ FAIL - No se pudo eliminar la tarea');
                failed++;
            }
        } else {
            console.log('  ⏭️ SKIP - No hay ID de tarea creada');
        }

        // Test 7: GET /tasks/:id (verificar eliminación)
        console.log('\nTest 7: GET /tasks/:id - Verificar tarea eliminada');
        if (createdTaskId) {
            const getDeletedResult = await request('GET', `/tasks/${createdTaskId}`);
            if (getDeletedResult.status === 404) {
                console.log('  ✅ PASS - Tarea no encontrada (404)');
                passed++;
            } else {
                console.log('  ❌ FAIL - La tarea aún existe');
                failed++;
            }
        } else {
            console.log('  ⏭️ SKIP - No hay ID de tarea creada');
        }

        // Test 8: POST /tasks (validación - sin título)
        console.log('\nTest 8: POST /tasks - Validación (sin título)');
        const invalidResult = await request('POST', '/tasks', {
            description: 'Sin título'
        });
        if (invalidResult.status === 400) {
            console.log('  ✅ PASS - Retorna 400 para datos inválidos');
            passed++;
        } else {
            console.log('  ❌ FAIL - No validó correctamente');
            failed++;
        }

        // Test 9: GET /health
        console.log('\nTest 9: GET /health - Health check');
        const healthResult = await request('GET', '/health');
        if (healthResult.status === 200 && healthResult.data.status === 'ok') {
            console.log('  ✅ PASS - Health check responde correctamente');
            passed++;
        } else {
            console.log('  ❌ FAIL - Health check falló');
            failed++;
        }

    } catch (error) {
        console.error('\n❌ Error ejecutando tests:', error.message);
        console.log('\n⚠️  Asegúrate de que el servidor esté corriendo:');
        console.log('   npm start');
        process.exit(1);
    }

    // Resumen
    console.log('\n' + '='.repeat(50));
    console.log('📊 RESUMEN DE TESTS');
    console.log('='.repeat(50));
    console.log(`✅ Pasados: ${passed}`);
    console.log(`❌ Fallidos: ${failed}`);
    console.log(`📈 Total: ${passed + failed}`);
    
    if (failed === 0) {
        console.log('\n🎉 Todos los tests pasaron exitosamente!');
        process.exit(0);
    } else {
        console.log('\n⚠️  Algunos tests fallaron');
        process.exit(1);
    }
}

// Ejecutar tests
runTests();
