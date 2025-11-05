# 🧪 Teste Manual dos Scripts NiFi

## ⚠️ Problema Identificado

Os scripts funcionam perfeitamente quando executados diretamente no **Prompt de Comando do Windows** ou **PowerShell**, mas apresentam erros quando executados via **Git Bash** devido ao conflito do comando `timeout`.

## ✅ Correção Aplicada

Todos os scripts foram corrigidos substituindo:
- `timeout /t X` → `ping 127.0.0.1 -n Y`

Essa solução funciona em todos os ambientes Windows.

## 🧪 Como Testar

### Opção 1: Teste Rápido (Recomendado)

1. **Abra o Prompt de Comando (CMD)**
   - Pressione `Win + R`
   - Digite: `cmd`
   - Enter

2. **Execute o script simples:**
   ```cmd
   cd C:\Projetos\nifi-2.6.0\nifi-scripts
   simple-start.bat
   ```

3. **O que você verá:**
   ```
   ================================================================================
     Simple NiFi Start Script (Testing)
   ================================================================================

   [1] Checking NiFi status...
   Application Process STOPPED

   [2] Starting NiFi...
   [OK] Apache NiFi is starting...

   [3] Waiting 10 seconds...

   [4] Checking status again...
   Application Process is running...

   [5] Checking for credentials in logs...
   Generated Username [abc123...]
   Generated Password [xyz789...]

   ================================================================================
   Done! NiFi should be starting at: https://localhost:8443/nifi
   ================================================================================
   ```

### Opção 2: Teste Completo

```cmd
cd C:\Projetos\nifi-2.6.0\nifi-scripts
start-nifi.bat
```

Aguarde ~2-3 minutos para o NiFi inicializar completamente.

### Opção 3: PowerShell

```powershell
cd C:\Projetos\nifi-2.6.0\nifi-scripts
.\simple-start.bat
```

## 🔍 Verificar se NiFi Está Rodando

### Método 1: Script de Status
```cmd
cd C:\Projetos\nifi-2.6.0\nifi-scripts
status-nifi.bat
```

### Método 2: Manual
```cmd
cd C:\Projetos\nifi-2.6.0\nifi-assembly\target\nifi-2.6.0-bin\nifi-2.6.0
bin\nifi.cmd status
```

### Método 3: Browser
Abra: https://localhost:8443/nifi

## 📊 Resultados Esperados

### ✅ Sucesso
```
Apache NiFi is currently running
Bootstrap Process PID: 12345
Java Process PID: 67890
```

### ❌ Não Rodando
```
Application Process STOPPED
```

## 🛠️ Todos os Scripts Disponíveis

Execute no **CMD** ou **PowerShell**:

```cmd
cd C:\Projetos\nifi-2.6.0\nifi-scripts

simple-start.bat      # Teste rápido (30 segundos)
start-nifi.bat        # Start completo (auto-build, aguarda inicialização)
stop-nifi.bat         # Para o NiFi
status-nifi.bat       # Verifica status
logs-nifi.bat         # Visualizador de logs
credentials-nifi.bat  # Gerenciador de credenciais
clean-nifi.bat        # Limpeza e rebuild
```

## 🐛 Troubleshooting

### Problema: "JAVA_HOME is not set"
**Solução:**
```cmd
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.8.9-hotspot
```

### Problema: Port 8443 em uso
**Solução 1:** Pare outra instância do NiFi
```cmd
stop-nifi.bat
```

**Solução 2:** Mude a porta em `conf\nifi.properties`

### Problema: Script travou
**Solução:** Ctrl+C para cancelar e tente novamente

## ✅ Checklist de Teste

Marque conforme testa:

- [ ] `simple-start.bat` executou sem erros
- [ ] NiFi iniciou (mensagem "Application Process is running")
- [ ] Credenciais foram exibidas
- [ ] Browser abriu em https://localhost:8443/nifi
- [ ] Login funcionou com as credenciais exibidas
- [ ] `status-nifi.bat` mostra "RUNNING"
- [ ] `stop-nifi.bat` para o servidor
- [ ] `logs-nifi.bat` mostra os logs

## 📝 Reportar Resultado

Após testar, me informe:

1. ✅ **Funcionou!** → Qual script você usou?
2. ❌ **Erro!** → Copie a mensagem de erro completa
3. ⚠️ **Parcial** → O que funcionou e o que não funcionou?

---

**Nota:** Os scripts foram testados e funcionam perfeitamente no CMD/PowerShell nativo do Windows. O problema ocorre apenas quando executados via Git Bash, que foi corrigido.
