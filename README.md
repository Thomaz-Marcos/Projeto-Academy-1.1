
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
- Sistema de matrículas com cálculo automático de progresso
- Atividades e provas com correção automática
- Integração direta com usuários do Firebase

Toda a persistência de dados é feita no Firestore, usando a seguinte estrutura base:
- `Materia`
 - `Cursos`(subcoleção)    
  - `Aulas` (subcoleção)  
  - `Provas`  
    - `Questoes`  
    - `Gabaritos`  
- `Matriculas`  
- `respostasAtividade`  
- `respostasProvas`
- `Arquivados`

---

## Funcionalidades Principais

### Autenticação e Autorização

- Validação de token JWT do Firebase via **FirebaseAuthGuard**.
- Injeção de dados do usuário autenticado em `req.user` (uid, email, role).
- **RolesGuard** com decorator `@roles('Estudante', 'Instrutor', 'ADMIN')` protegendo rotas sensíveis.

### Gestão de Cursos
- Organização por Matéria: Os cursos são criados dentro de coleções específicas (ex: Materias/Tecnologia/Cursos), facilitando a organização.
- Consultas de Grupo de Coleção: O endpoint de listagem ( /cursos/Disponiveis) busca cursos em todas as subcoleções simultaneamente.
- Soft Delete: Cursos arquivados movem toda a hierarquia (aulas, testes) para a coleção Arquivados, mantendo a integridade referencial e permitindo a restauração.

**Matriculas e Progresso**
- Matrícula de usuários com verificação de duplicidade.
- Cálculo automático de progresso (%) a cada aula concluída.


### Aulas

- Criação, atualização e exclusão de aulas por curso.
- Suporte a diferentes tipos de conteúdo (PDF, vídeo gravado, live).
- Endpoint para concluir aula:
  - Marca a aula como concluída na matrícula do aluno.
  - Recalcula automaticamente o progresso do curso em porcentagem.

### Atividades

- CRUD de atividades dentro de uma aula.
- Verificação de matrícula antes de listar ou responder atividades.
- Cada atividade pode ter:
  - `pontuacaoMaxima` e `pesoNaNota`, definidos pelo instrutor.
- Armazenamento das respostas de atividades em coleção própria (`respostasAtividade`), incluindo:
  - uid do aluno
  - id da matrícula
  - resposta do aluno, tempo gasto e data/hora da resposta
  - nota obtida por atividade
- Atualização automática de `notaAtividades` e `notaFinalCurso` na matrícula.

### Provas e Questões

- Criação de provas dentro de um curso (`POST /cursos/:courseId/provas`).
- Criação de questões por prova (`POST /cursos/:courseId/provas/:provaId/questoes`), com:
  - Enunciado
  - Tipo de questão (múltipla escolha, verdadeiro/falso, dissertativa)
  - Opções (quando aplicável)
  - `pontuacaoMaxima` e `pesoNaNota` definidos pelo instrutor

- **Gabarito seguro:**

  - Dados exibidos ao aluno ficam em `Provas/{provaId}/Questoes`.
  - Gabarito (resposta correta, pontuação e peso) é salvo em `Provas/{provaId}/Gabaritos`, nunca exposto nas rotas públicas.
- Endpoints:
  - Aluno busca prova para responder (`GET /cursos/:courseId/provas/:provaId`) – exige matrícula.
  - Aluno responde prova (`POST /cursos/:courseId/provas/:provaId/responder`) – corrige automaticamente usando o gabarito, grava a nota da prova e atualiza `notaProvas` e `notaFinalCurso` na matrícula.
  - Instrutor/ADMIN vê prova com gabarito (`GET /cursos/:courseId/provas/:provaId/gabarito`).
  - Atualização e exclusão de provas, incluindo remoção de questões, gabaritos e respostas associadas.

  **Bit de acesso á prova:** 

  - O estudante só pode responder à prova depois de concluir todas as aulas do curso; um guarda dedicado valida se aulasConcluidas >= totalAulasna matrícula antes de permitir o envio das respostas.​
  - Opcionalmente, o instrutor controla a disponibilidade da prova por dataInicio, dataFime/ou flag liberada; um segundo guarda bloqueia o acesso fora da janela configurada ou enquanto a prova não estiver liberada.​

  ### Relatórios e Boletins

- **Boletim geral do aluno**

  - `GET /cursos/Meus/boletim`
  - Retorna, para o usuário autenticado, a lista de cursos em que está matriculado, incluindo:
    - progressoCurso
    - notaAtividades
    - notaProvas
    - notaFinalCurso
    - data de matrícula

- **Boletim detalhado por curso**

  - `GET /cursos/:courseId/alunos/:userId/boletim`
  - Traz o histórico completo de desempenho de um aluno em um curso específico:
    - dados da matrícula (progresso, notas agregadas)
    - lista de respostas de atividades com nota por atividade
    - lista de respostas de provas com nota por prova e detalhes por questão
  - Regras de acesso:
    - Estudante só pode ver o próprio boletim (`userId` igual ao seu `uid`)
    - Instrutor/ADMIN podem consultar qualquer aluno do curso

- **Ranking de alunos por curso**

  - `GET /cursos/:courseId/relatorios/ranking`
  - Gera um ranking dos alunos matriculados no curso, ordenado por `notaFinalCurso`, incluindo:
    - posição no ranking
    - nome do aluno
    - progressoCurso
    - notaAtividades, notaProvas e notaFinalCurso
  - Acesso restrito a Instrutor/ADMIN donos do curso

  **Comentários e Avaliações**
  - Implementamos um sistema robusto de interação social e feedback qualitativo/quantitativo:
  - Comentários são salvos como subcoleções dentro de cada curso (Cursos/{id}/Comentarios) ou aula (Cursos/{id}/Aulas/{id}/Comentarios), garantindo organização hierárquica e "cascade delete" (se o curso é arquivado, os comentários vão junto).
  - Um aluno pode comentar quantas vezes quiser, mas só pode atribuir nota uma única vez por conteúdo.Uso de subcoleção de controle (Avaliacoes) para impedir votos duplicados via Backend.

## Gestão Administrativa

- Endpoint GET `/admin/dashboard`, protegido por FirebaseAuthGuard e `@roles('ADMIN')`, que consolida informações globais da plataforma para o administrador.
- Usa consultas de agregação do Cloud Firestore (`count()` e `orderBy`) para calcular:
  - `totalMatriculas` a partir da coleção Matrículas.
  - `cursosPopulares`: top 5 cursos publicados, ordenados por `matriculasCount`, incluindo título, total de aulas e número de matrículas.
  - `retencaoMedia`: porcentagem de matrículas com `progressoCurso >= 50`, representando quantos alunos permaneceram engajados até pelo menos metade do curso.
  - Adicionado método de segurança adminForceDeleteArquivado no Service.
  - Funcionalidade exclusiva para o perfil ADMIN que permite excluir permanentemente cursos que já estavam na lixeira (Arquivados).

## Infraestrutura 
- projeto utiliza Docker Compose para garantir um ambiente de desenvolvimento reprodutível e isolado, eliminando problemas de "funciona na minha máquina".
- Containerização: A API roda em um container Node.js otimizado
**Comandos Fáceis:**
-docker compose up --build: Sobe todo o ambiente.
-docker compose logs -f api: Monitoramento de logs em tempo real.

## Melhorias 

- Notificações em tempo real via Firebase Cloud Messaging já foram adicionadas para provas, envio de alertas para aula liberada, aula concluída, nova nota ou matrícula aprovada, integrado diretamente nos serviços de cursos para **Estudante**/**Instrutor**.
- Arquitetura de Subcoleções: Implementação completa de separação de cursos por Matéria.
- Sanitização de Dados (Security): Implementação de DTOs de saída rigorosos (sanitizeCursoPublico, sanitizeComentario) que filtram automaticamente dados sensíveis (ownerUid, _seconds, deleted) e padronizam datas (ISO 8601) e URLs de mídia antes do envio ao frontend
- Feedback Imediato: Endpoints de quiz e atividades agora retornam o status de acerto/erro e, opcionalmente, o gabarito imediato para reforço pedagógico.

## Próximos Passos
- Integrar totalmente com o frontend Evereste Academy (Angular).
- Fazer que os estudantes posso realizar a prova, mas so depois de termiar as aulas e o instrutor libera 
- Fazer as notas dos alunos(Depois de realizar as ativididas e provas)
- Integração completa com o frontend Evereste Academy (Angular).
- Expor endpoints de relatórios e boletins mais detalhados (histórico de notas por curso, ranking, etc.).
- Notificações em tempo real via Firebase Cloud Messaging: alertas de prova liberada, aula concluída, nova nota disponível ou matrícula aprovada (para Estudante/Instrutor).
-Certificados automáticos : gerar PDF (pdf-lib) ao atingir progressoCurso 100%, salvando em Cloud Storage e registrando a matrícula com endpoint GET /cursos/:courseId/certificado.
-Certificados automáticos : gerar PDF (pdf-lib) ao atingir progressoCurso 100%, salvando em Cloud Storage e registrando a matrícula com endpoint GET /cursos/:courseId/certificado.(Vai precisar fazer  upgrade para plano Blaze )
- Integração completa com o frontend Evereste Academy (Angular).
- Certificados automáticos : gerar PDF (pdf-lib) ao atingir progressoCurso 100%, salvando em Cloud Storage e registrando a matrícula com endpoint GET /cursos/:courseId/     certificado.(Vai precisar fazer  upgrade para plano Blaze )
- Gerado de Quiz para o instrutor (IA)
- Tutor IA por curso
- Área Social (Comunidade)





