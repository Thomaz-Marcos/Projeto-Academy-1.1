
# LIDS – Backend da Plataforma Evereste Academy

API REST em desenvolvimento em **NestJS** com **Firebase Admin (Cloud Firestore + Authentication)** para gerenciar toda a lógica de cursos, aulas, atividades, provas e matrículas da Evereste Academy.

- **Status:** Em desenvolvimento  
- **Backend:** NestJS 10 + Firebase Admin SDK  
- **Banco de dados:** Cloud Firestore (NoSQL)  
- **Autenticação:** Firebase Authentication (JWT)

---

## Visão Geral

Este backend fornece os serviços de gestão educacional que alimentam o frontend Evereste Academy, incluindo:

- Controle de acesso por função (Estudante, Instrutor, ADMIN)
- Criação e gerenciamento de cursos e aulas
- Sistema de matrículas com progresso automático
- Atividades e provas com correção automática
- Integração direta com usuários do Firebase

Toda a persistência de dados é feita no Firestore, usando a seguinte estrutura base:

- `Cursos`  
  - `Aulas` (subcoleção)  
  - `Provas`  
    - `Questoes`  
    - `Gabaritos`  
- `Matriculas`  
- `respostasAtividade`  
- `respostasProvas`

---

## Funcionalidades Principais

### Autenticação e Autorização

- Validação de token JWT do Firebase via **FirebaseAuthGuard**.
- Injeção de dados do usuário autenticado em `req.user` (uid, email, role).
- **RolesGuard** com decorator `@roles('Estudante', 'Instrutor', 'ADMIN')` protegendo rotas sensíveis.

### Cursos e Matrículas

- CRUD de cursos (Instrutor / ADMIN).
- Listagem de:
  - Cursos publicados (`/cursos/Disponiveis`).
  - Cursos em que o usuário está matriculado (`/cursos/Meus`).
- Matrícula de usuários em cursos, com:
  - Dados do aluno e instrutor.
  - Contagem de aulas do curso.
  - Progresso inicial zerado.

### Aulas

- Criação, atualização e exclusão de aulas por curso.
- Suporte a diferentes tipos de conteúdo (PDF, vídeo gravado, live).
- Endpoint para concluir aula:
  - Marca a aula como concluída na matrícula.
  - Recalcula automaticamente o progresso do curso em porcentagem.

### Atividades

- CRUD de atividades dentro de uma aula.
- Verificação de matrícula antes de listar ou responder atividades.
- Armazenamento das respostas de atividades em coleção própria (`respostasAtividade`), incluindo:
  - uid do aluno
  - id da matrícula
  - tempo gasto
  - data/hora da resposta

### Provas e Questões

- Criação de provas dentro de um curso (`/cursos/:courseId/provas`).
- Criação de questões por prova (`/cursos/:courseId/provas/:provaId/questoes`), com:
  - Enunciado
  - Tipo de questão (múltipla escolha, verdadeiro/falso, etc.)
  - Opções
- **Gabarito seguro:**
  - Dados exibidos ao aluno ficam em `Provas/{provaId}/Questoes`.
  - Gabarito (resposta correta e pontuação) é salvo em `Provas/{provaId}/Gabaritos`, nunca exposto nas rotas públicas.
- Endpoints:
  - Aluno busca prova para responder (`GET /cursos/:courseId/provas/:provaId`) – exige matrícula.
  - Aluno responde prova (`POST /cursos/:courseId/provas/:provaId/responder`) – corrige automaticamente usando o gabarito e grava nota.
  - Instrutor/ADMIN vê prova com gabarito (`GET /cursos/:courseId/provas/:provaId/gabarito`).
  - Atualização e exclusão de provas, incluindo remoção de questões, gabaritos e respostas associadas.

---

## Próximos Passos

- Integrar totalmente com o frontend Evereste Academy (Angular).
- Fazer que os estudantes posso realizar a prova, mas so depois de termiar as aulas e o instrutor libera 
- Fazer as notas dos alunos(Depois de realizar as ativididas e provas)

