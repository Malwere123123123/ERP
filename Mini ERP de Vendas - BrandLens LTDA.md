# Mini ERP de Vendas - BrandLens LTDA

## Descrição
Sistema ERP completo desenvolvido em HTML, CSS e JavaScript para gerenciamento de vendas, clientes e indicadores da BrandLens LTDA. Todos os dados são armazenados localmente no navegador (localStorage).

## Arquivos do Sistema
- `index.html` - Estrutura principal do sistema
- `style.css` - Estilos e identidade visual (azul, roxo, preto)
- `script.js` - Lógica de funcionamento e persistência de dados
- `README.md` - Este arquivo de instruções

## Como Usar

### 1. Primeiro Acesso
1. Abra o arquivo `index.html` em qualquer navegador moderno
2. Na tela de login, digite uma senha com pelo menos 6 caracteres (incluindo letras e números)
3. Clique em "Entrar" - a senha será cadastrada automaticamente
4. O sistema redirecionará para a tela principal

### 2. Acessos Seguintes
1. Digite a mesma senha cadastrada no primeiro acesso
2. Clique em "Entrar" para acessar o sistema

### 3. Funcionalidades Principais

#### Dashboard
- **KPIs**: Receita Total, Total de Vendas, Ticket Médio, Total de Clientes
- **Gráfico de Barras**: Receita diária dos últimos 7 dias
- **Gráfico de Pizza**: Proporção de serviços prestados
- **Ranking**: Top 3 clientes por receita
- **Tabela**: 5 vendas mais recentes

#### Vendas
- Formulário para lançamento de vendas
- Campos: Data, Cliente, Serviço, Valor, Observação
- Lista de serviços pré-cadastrados (Pacote Básico, Pacote Premium, Foto Avulsa)
- Validação de campos obrigatórios

#### Clientes
- Botão "Adicionar Cliente" abre modal
- Campos: Nome, Telefone, Email, Observações
- Lista visual de todos os clientes cadastrados
- Validação para evitar clientes duplicados

#### Configurações
- Nome da Empresa
- Preços padrão (Pacote e Imagem unitária)
- Metas mensais (Receita e Vendas)
- **Zona de Perigo**: Botão para apagar todos os dados (com confirmação dupla)

#### Logoff
- Encerra a sessão e retorna à tela de login

## Características Técnicas

### Segurança
- Senhas armazenadas com hash SHA-256
- Validação de senha (mínimo 6 caracteres, letras e números)
- Confirmação dupla para operações críticas

### Persistência
- Todos os dados salvos no localStorage do navegador
- Dados mantidos mesmo após fechar o navegador
- Carregamento automático dos dados ao abrir o sistema

### Responsividade
- Interface adaptável para desktop, tablet e mobile
- Navegação otimizada para telas menores
- Formulários e modais responsivos

### Identidade Visual
- Cores da BrandLens: azul (#3b82f6), roxo (#7c3aed), preto
- Gradientes e efeitos visuais modernos
- Animações e transições suaves
- Feedback visual para interações

## Navegadores Compatíveis
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Estrutura de Dados

### Clientes
```json
{
  "id": timestamp,
  "name": "Nome do Cliente",
  "phone": "Telefone",
  "email": "Email",
  "observation": "Observações",
  "createdAt": "ISO Date"
}
```

### Vendas
```json
{
  "id": timestamp,
  "date": "YYYY-MM-DD",
  "client": "Nome do Cliente",
  "service": "Tipo de Serviço",
  "value": 0.00,
  "observation": "Observações",
  "timestamp": "ISO Date"
}
```

### Configurações
```json
{
  "companyName": "BrandLens LTDA",
  "defaultPackagePrice": 500,
  "defaultImagePrice": 50,
  "monthlyRevenueGoal": 10000,
  "monthlySalesGoal": 20
}
```

## Backup e Restauração
- **Backup**: Os dados ficam no localStorage do navegador
- **Restauração**: Para transferir dados, use as ferramentas de desenvolvedor do navegador
- **Limpeza**: Use a "Zona de Perigo" nas Configurações para apagar todos os dados

## Suporte
Sistema desenvolvido especificamente para a BrandLens LTDA com propriedade intelectual exclusiva da empresa.

## Versão
1.0.0 - Sistema completo e funcional

