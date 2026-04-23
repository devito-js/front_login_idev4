# 🏁 F1 Racing System - Sistema de Corrida Fórmula 1

Sistema completo de gerenciamento de corridas estilo Fórmula 1 com login integrado, desenvolvido com Node.js/Express no backend e HTML/CSS/JavaScript no frontend.

## 🚀 Funcionalidades

### Sistema de Autenticação
- ✅ Login de usuários
- ✅ Cadastro de novos usuários
- ✅ Sessão persistente
- ✅ Logout seguro

### Gerenciamento de Corredores
- ✅ Cadastrar novos corredores
- ✅ Editar informações dos corredores
- ✅ Excluir corredores
- ✅ Visualizar lista de corredores

### Sistema de Voltas
- ✅ Registrar tempos de volta
- ✅ Histórico de voltas por corredor
- ✅ Cronometragem precisa

### Ranking e Estatísticas
- ✅ Ranking dos melhores tempos
- ✅ Pódio visual (1º, 2º, 3º lugar)
- ✅ Estatísticas de performance
- ✅ Total de voltas por corredor

## 🏗️ Estrutura do Projeto

```
projeto/
├── api_login_IDEV4/          # Backend API
│   ├── routes/
│   │   ├── users.js          # Rotas de usuários
│   │   └── corredor.js       # Rotas de corredores
│   ├── sql/
│   │   └── DDL.sql          # Script de criação do banco
│   ├── app.js               # Configuração Express
│   ├── server.js            # Servidor principal
│   ├── db.js                # Configuração do banco
│   └── package.json         # Dependências
└── front_login_idev4/        # Frontend
    ├── index.html           # Interface principal
    ├── styles.css           # Estilos com tema F1
    └── script.js            # Lógica JavaScript
```

## 🛠️ Configuração e Instalação

### 1. Banco de Dados
Primeiro, configure o banco MySQL:

1. Crie o banco de dados executando o script `sql/DDL.sql`
2. Configure as credenciais no arquivo `.env`

### 2. Backend (API)
```bash
cd api_login_IDEV4
npm install
cp .env.example .env
# Configure as variáveis no arquivo .env
npm start
```

### 3. Frontend
Abra o arquivo `front_login_idev4/index.html` em um servidor web local ou navegador.

Para servidor de desenvolvimento:
```bash
# Com Python
python -m http.server 8000

# Com Node.js (http-server)
npx http-server front_login_idev4 -p 8000

# Com PHP
php -S localhost:8000
```

## 🗄️ Estrutura do Banco de Dados

### Tabela: usuarios
- `id` (INT, AUTO_INCREMENT)
- `nome` (VARCHAR(255))
- `email` (VARCHAR(255))
- `senha` (VARCHAR(255))

### Tabela: corredores
- `id` (INT, AUTO_INCREMENT)
- `nome` (VARCHAR(255))
- `turma` (VARCHAR(255))

### Tabela: voltas
- `id` (INT, AUTO_INCREMENT)
- `tempo` (DECIMAL(10,2))
- `data` (TIMESTAMP)
- `corredores_id` (INT, FK)

## 🎮 Como Usar

### 1. Primeiro Acesso
1. Abra o frontend no navegador
2. Clique em "Registre-se aqui"
3. Preencha seus dados e crie uma conta
4. Faça login com suas credenciais

### 2. Gerenciando Corredores
1. Na seção "Corredores", clique em "Novo Corredor"
2. Preencha nome e turma do corredor
3. Use os botões "Editar" e "Excluir" para gerenciar

### 3. Registrando Voltas
1. Vá para a seção "Voltas"
2. Selecione um corredor
3. Digite o tempo em segundos (ex: 65.42)
4. Clique em "Registrar Volta"

### 4. Visualizando Ranking
1. Acesse a seção "Ranking"
2. Veja o pódio com os 3 melhores
3. Consulte a tabela completa de classificação

## 🎨 Características do Design

- **Tema Fórmula 1**: Cores vermelhas, preto e branco
- **Animações**: Efeitos de velocidade e movimento
- **Responsivo**: Funciona em desktop e mobile
- **Tipografia**: Fontes estilo corrida (Racing Sans One)
- **UX Moderna**: Interface intuitiva e profissional

## 🔧 API Endpoints

### Usuários
- `POST /users/login` - Login
- `POST /users/create` - Registro
- `GET /users` - Listar usuários
- `GET /users/:id` - Buscar usuário
- `PUT /users/edit/:id` - Editar usuário
- `DELETE /users/delete/:id` - Excluir usuário

### Corredores
- `GET /corredores` - Listar corredores
- `POST /corredores/create` - Criar corredor
- `GET /corredores/:id` - Buscar corredor
- `PUT /corredores/edit/:id` - Editar corredor
- `DELETE /corredores/delete/:id` - Excluir corredor
- `POST /corredores/:id/volta` - Registrar volta
- `GET /corredores/:id/voltas` - Voltas do corredor
- `GET /corredores/ranking/melhores-tempos` - Ranking

## 🔒 Segurança

- Validação de dados no frontend e backend
- Sanitização de inputs
- CORS configurado
- Tratamento de erros robusto
- Sessão segura no localStorage

## 📱 Responsividade

O sistema foi projetado para funcionar perfeitamente em:
- ✅ Desktop (1920px+)
- ✅ Tablet (768px - 1024px)
- ✅ Mobile (320px - 767px)

## 🚀 Próximas Melhorias

- [ ] Autenticação JWT
- [ ] Criptografia de senhas (bcrypt)
- [ ] Upload de fotos dos corredores
- [ ] Gráficos de performance
- [ ] Sistema de corridas/temporadas
- [ ] Notificações em tempo real
- [ ] Modo escuro/claro
- [ ] Exportação de dados (PDF/Excel)

## 👨‍💻 Desenvolvedor

**Guilherme Devito**
- Sistema criado para gerenciamento de corridas educacionais
- Tecnologias: Node.js, Express, MySQL, HTML5, CSS3, JavaScript

## 📄 Licença

Este projeto está licenciado sob a licença ISC.

---

🏁 **Que comecem as corridas!** 🏁