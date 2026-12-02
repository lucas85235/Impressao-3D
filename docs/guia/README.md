# Guia de uso do Gestão 3D

Passo a passo para usar o app no dia a dia: registrar vendas, receber pagamentos, cobrar pelo WhatsApp,
controlar gastos e saber se o mês deu lucro.

> As telas deste guia usam o **banco de demonstração**: clientes, valores e a chave Pix são fictícios.
> No seu app, os seus dados aparecem do mesmo jeito.

## Sumário

1. [Primeiro acesso](#primeiro-acesso)
   - [Como entrar no app](#como-entrar-no-app)
   - [Como criar a conta (só na primeira vez)](#como-criar-a-conta-só-na-primeira-vez)
   - [Como instalar no celular (Android e iPhone)](#como-instalar-no-celular-android-e-iphone)
   - [Como andar pelo app](#como-andar-pelo-app)
2. [Início: a foto do negócio](#início-a-foto-do-negócio)
   - [Como ver quem está devendo hoje](#como-ver-quem-está-devendo-hoje)
   - [Como ver quanto vai entrar nos próximos meses](#como-ver-quanto-vai-entrar-nos-próximos-meses)
   - [Como saber se o mês deu lucro](#como-saber-se-o-mês-deu-lucro)
   - [Como trocar o período (mês ou ano)](#como-trocar-o-período-mês-ou-ano)
   - [Como ver os gráficos em tabela](#como-ver-os-gráficos-em-tabela)
3. [Vendas](#vendas)
   - [Como registrar uma venda](#como-registrar-uma-venda)
   - [Como lançar itens, desconto e frete](#como-lançar-itens-desconto-e-frete)
   - [Como escolher a forma de pagamento](#como-escolher-a-forma-de-pagamento) (à vista, parcelado, entrada + parcelas, personalizado)
   - [Como registrar uma venda paga na hora](#como-registrar-uma-venda-paga-na-hora)
   - [Como registrar um orçamento](#como-registrar-um-orçamento)
   - [Como acompanhar a situação do pedido](#como-acompanhar-a-situação-do-pedido)
   - [Como achar uma venda (filtros e busca)](#como-achar-uma-venda-filtros-e-busca)
4. [Na página da venda](#na-página-da-venda)
   - [Como registrar um pagamento (total, parcial ou de uma parcela)](#como-registrar-um-pagamento-total-parcial-ou-de-uma-parcela)
   - [Como o abatimento funciona](#como-o-abatimento-funciona)
   - [Como cobrar pelo WhatsApp](#como-cobrar-pelo-whatsapp)
   - [Como editar uma venda](#como-editar-uma-venda)
   - [Como cancelar uma venda que já tem pagamento](#como-cancelar-uma-venda-que-já-tem-pagamento)
5. [Cobranças](#cobranças)
   - [Como cobrar os atrasados](#como-cobrar-os-atrasados)
   - [Como ver suas contas a pagar](#como-ver-suas-contas-a-pagar)
6. [Clientes](#clientes)
7. [Gastos](#gastos)
   - [Como registrar um gasto](#como-registrar-um-gasto)
   - [Como registrar uma compra parcelada](#como-registrar-uma-compra-parcelada)
   - [Pago × a pagar](#pago--a-pagar)
8. [Produtos](#produtos)
9. [Calculadora de custo](#calculadora-de-custo)
   - [Como calcular o custo de uma peça](#como-calcular-o-custo-de-uma-peça)
   - [Como chegar no preço de venda](#como-chegar-no-preço-de-venda)
   - [Como ajustar a impressora e salvar seus padrões](#como-ajustar-a-impressora-e-salvar-seus-padrões)
   - [Como salvar o resultado no catálogo](#como-salvar-o-resultado-no-catálogo)
10. [Campanhas no Instagram](#campanhas-no-instagram)
    - [Antes da primeira campanha](#antes-da-primeira-campanha)
    - [Como criar uma campanha](#como-criar-uma-campanha)
    - [Como turbinar no Instagram](#como-turbinar-no-instagram)
    - [Como marcar as vendas que vieram do anúncio](#como-marcar-as-vendas-que-vieram-do-anúncio)
    - [Como saber se o anúncio valeu a pena](#como-saber-se-o-anúncio-valeu-a-pena)
    - [Datas comemorativas e dicas](#datas-comemorativas-e-dicas)
11. [Configurações](#configurações)
   - [Nome do negócio, chave Pix e antecedência dos lembretes](#nome-do-negócio-chave-pix-e-antecedência-dos-lembretes)
   - [Como personalizar as mensagens de cobrança](#como-personalizar-as-mensagens-de-cobrança)
   - [Como ativar as notificações no celular](#como-ativar-as-notificações-no-celular)
   - [Tema claro ou escuro](#tema-claro-ou-escuro)
   - [Como trocar a senha e os dados de acesso](#como-trocar-a-senha-e-os-dados-de-acesso)
   - [Como fazer backup](#como-fazer-backup)
12. [Lembrete diário automático](#lembrete-diário-automático)
13. [Boas práticas: roteiro semanal](#boas-práticas-roteiro-semanal)
14. [Dúvidas rápidas](#dúvidas-rápidas)

---

## Primeiro acesso

### Como entrar no app

1. Abra o endereço do app no navegador (ou toque no ícone, se já instalou).
2. Digite **e-mail** e **senha** e toque em **Entrar**.

<p align="center"><img src="img/login-celular.png" width="260" alt="Tela de login no celular"></p>

- O login dura **30 dias** e se renova sozinho enquanto você usa o app. Para sair antes, use **Sair**.
- Errou a senha várias vezes seguidas? O app bloqueia novas tentativas por alguns minutos (proteção contra invasão). Espere uns 15 minutos e tente de novo.
- Esqueceu a senha? Não há recuperação por e-mail: quem cuida da instalação gera uma senha nova com `npm run senha` (veja o [README do projeto](../../README.md)).

### Como criar a conta (só na primeira vez)

Quando o app ainda não tem conta, ele abre a tela **Bem-vindo! 👋** em vez do login.

1. Preencha **Seu nome** e **Nome do negócio** (aparece no app e nas mensagens de cobrança).
2. Preencha **E-mail** e **Senha** (mínimo de 8 caracteres) e repita a senha em **Confirme a senha**.
3. Em **Código de configuração** (aparece no app publicado), digite o `SETUP_CODE`, o código definido na hora de publicar o app (veja o [README do projeto](../../README.md)). Ele impede que um estranho crie a conta antes de você.
4. Toque em **Criar conta e entrar**.

O app tem **uma conta só**, a sua. Depois de criada, essa tela não aparece mais.

### Como instalar no celular (Android e iPhone)

O Gestão 3D pode ser **instalado na tela inicial** como um app: abre em tela cheia e recebe notificações.

**Android (Chrome)**

1. Abra o endereço do app no Chrome e entre na sua conta.
2. Toque no menu **⋮** e em **Instalar app** (em alguns celulares: **Adicionar à tela inicial**).
3. Confirme. O ícone **Gestão 3D** aparece junto com os outros apps.
4. Dica: segure o dedo no ícone para ver os atalhos **Nova venda**, **Cobranças** e **Novo gasto**.

**iPhone (Safari)**

1. Abra o endereço do app no **Safari** e entre na sua conta.
2. Toque em **Compartilhar** (o quadrado com a seta para cima) → **Adicionar à Tela de Início** → **Adicionar**.
3. Daqui em diante, abra o app **pelo ícone** da Tela de Início. No iPhone, as notificações só funcionam assim (e com iOS 16.4 ou mais novo).

**Computador**: no Chrome ou no Edge também dá para instalar, pelo ícone de instalação na barra de endereço. É opcional.

Depois de instalar, [ative as notificações](#como-ativar-as-notificações-no-celular) para receber o resumo diário.

### Como andar pelo app

- **No computador**: o menu fica à esquerda, com o botão **Nova venda** no topo, as telas (Início, Vendas, Cobranças, Clientes, Gastos, Produtos, Calculadora, Campanhas, Configurações) e, embaixo, o tema e o **Sair**.
- **No celular**: a barra de baixo tem **Início**, **Vendas**, o botão **+**, **Cobranças** e **Menu**.
  - O **+** abre os atalhos **Nova venda**, **Novo gasto**, **Novo cliente** e **Novo produto**.
  - O **Menu** mostra as outras telas, o tema e **Sair da conta**.
- O número vermelho em **Cobranças** é quantas parcelas estão **atrasadas ou vencem hoje**.

<p align="center">
  <img src="img/celular-adicionar.png" width="260" alt="Botão + no celular com os atalhos de cadastro">
  &nbsp;
  <img src="img/celular-menu.png" width="260" alt="Menu do celular com as telas, o tema e Sair da conta">
</p>

---

## Início: a foto do negócio

A tela **Início** responde três perguntas: *quem me deve hoje?*, *quanto vai entrar nos próximos meses?* e *o mês deu lucro?*

![Início no computador: alerta de atrasados, cobranças de hoje e previsão de recebimentos](img/inicio-desktop.png)

### Como ver quem está devendo hoje

- A **faixa vermelha** aparece quando há parcelas atrasadas (ex.: "13 cobranças atrasadas somando R$ 967,03"). Toque em **Cobrar →** para abrir a lista de atrasadas.
- O quadro **Cobranças** mostra a situação **de hoje** e não muda com o período escolhido mais abaixo:
  - **Em aberto**: tudo o que os clientes ainda devem;
  - **Atrasado**: parcelas vencidas e não pagas;
  - **Vence hoje**;
  - **Próximos 7 dias**.
- Logo abaixo vêm as primeiras parcelas da fila, com os botões **WhatsApp** e **Receber** (veja [Como cobrar pelo WhatsApp](#como-cobrar-pelo-whatsapp) e [Como registrar um pagamento](#como-registrar-um-pagamento-total-parcial-ou-de-uma-parcela)). **Ver todas** abre a tela Cobranças.
- Se alguma conta sua vence nos próximos 7 dias, aparece o aviso "N contas a pagar nos próximos 7 dias".

<p align="center"><img src="img/celular-inicio.png" width="280" alt="Início no celular com a barra de navegação embaixo"></p>

### Como ver quanto vai entrar nos próximos meses

O gráfico **Previsão de recebimentos** soma as parcelas que vão vencer em cada mês, do mês atual até 5 meses à frente.
As parcelas já atrasadas ficam fora dele: estão no quadro de cobranças.

### Como saber se o mês deu lucro

Role até **Resultados**.

![Resultados do mês: lucro, recebido, gastos, vendido e ticket médio](img/inicio-resultados.png)

- **Lucro** (ou **Prejuízo**, em vermelho) = **Recebido − Gastos** do período. A seta mostra a variação em relação ao período anterior.
- **Recebido**: todos os pagamentos com data no período, de vendas de qualquer mês.
- **Gastos**: só os gastos **já pagos** com data no período. Contas ainda não pagas ficam de fora até você marcá-las como pagas.
- **Margem sobre o recebido**: quanto sobrou de cada real que entrou.
- **Vendido**: soma dos pedidos feitos no período e quantos foram. **Ticket médio** = vendido ÷ número de vendas.

> 💡 **O lucro é calculado pelo caixa**: dinheiro que entrou menos dinheiro que saiu. Por isso **Vendido** e **Recebido** quase nunca batem.
> Uma venda em 3x entra inteira no Vendido do mês em que foi feita, mas no Recebido aparece aos poucos, no mês de cada pagamento.
> Orçamentos e vendas canceladas não contam no Vendido. Já o dinheiro recebido de uma venda que depois foi cancelada continua no Recebido
> (veja [Como cancelar uma venda que já tem pagamento](#como-cancelar-uma-venda-que-já-tem-pagamento)).

Mais abaixo, três rankings do período:

![Gastos por categoria, produtos mais vendidos e canais de venda](img/inicio-rankings.png)

- **Gastos por categoria**: para onde foi o dinheiro (só gastos pagos).
- **Produtos mais vendidos**: pelo valor vendido, com a quantidade.
- **Canais de venda**: de onde vieram os pedidos. Vendas sem canal aparecem como "Não informado".

No fim da página ficam as **Últimas vendas**.

### Como trocar o período (mês ou ano)

Os controles ficam ao lado do título **Resultados**:

- **Mês / Ano** escolhe o tamanho do período.
- As setas **‹ ›** voltam e avançam um mês (ou um ano).
- Fora do período atual, aparece o botão **Hoje** para voltar.
- No modo **Mês**, o gráfico **Recebido x Gastos por mês** mostra os 12 meses até o mês escolhido. No modo **Ano**, mostra os meses daquele ano, e a comparação passa a ser com o ano anterior.

O quadro de cobranças e a previsão no topo não mudam: eles sempre mostram a situação de hoje.

### Como ver os gráficos em tabela

Os gráficos **Previsão de recebimentos** e **Recebido x Gastos por mês** têm o botão **Tabela** no canto.
Ele troca as barras pelos números exatos, e **Gráfico** volta. No **Recebido x Gastos por mês**, a tabela mostra também o **Resultado** de cada mês.

![Recebido x Gastos por mês em modo tabela](img/inicio-tabela.png)

Nos gráficos, **azul** é o que entrou (recebido) e **laranja** é o que saiu (gastos).

---

## Vendas

### Como registrar uma venda

Onde começar: botão **Nova venda** (no menu, no Início ou na tela Vendas), **+ → Nova venda** no celular
ou **Nova venda** na ficha do cliente (já vem com ele escolhido).

![Nova venda: cliente, pedido e resumo](img/venda-nova-topo.png)

1. **Cliente**: escolha na lista ou toque em **Novo** para cadastrar na hora (nome e WhatsApp). Para venda sem cadastro, deixe "Sem cliente / venda avulsa".
2. **Título do pedido** (opcional): se ficar vazio, o app usa o nome dos itens (ex.: "3x Chaveiro personalizado + 1 item").
3. **Data da venda** (hoje, se não mudar) e **Situação** (veja [a situação do pedido](#como-acompanhar-a-situação-do-pedido)).
4. **Canal da venda**: digite ou escolha uma sugestão (Instagram, WhatsApp, Indicação, Feira/Evento, Shopee…). É o que alimenta o ranking de canais.
   Veio de um anúncio? Escolha a campanha em **Veio de uma campanha?** (o campo aparece quando existe alguma [campanha](#campanhas-no-instagram)).
5. **Entrega prevista** (opcional).
6. Preencha os **Itens** e o **Pagamento** (próximas seções).
7. Confira o **Resumo** (à direita no computador, no fim da página no celular) e toque em **Registrar venda**. O app abre a página da venda.

> 💡 **Campos de dinheiro funcionam como app de banco**: os números entram pela direita.
> Para R$ 45,00, digite `4500`, sem vírgula.

### Como lançar itens, desconto e frete

![Itens: um do catálogo e um avulso, com desconto e frete](img/venda-nova-itens.png)

- **Produto do catálogo**: ao escolher um, a descrição, o valor e o custo vêm preenchidos. Dá para mudar o valor só nesta venda. (Esse campo aparece quando há [produtos cadastrados](#produtos).)
- **Item avulso**: deixe "Item avulso" e escreva a descrição (ex.: uma peça sob medida).
- Preencha **Qtd.**, **Valor unitário** e, se souber, o **Custo unitário** (opcional: serve para calcular a margem).
- **Adicionar item** inclui outra linha; a lixeira remove.
- **Desconto** (em reais) e **Frete cobrado do cliente**. Total = itens − desconto + frete.
- O **Resumo** mostra o total, o **custo estimado** e a **margem** (o frete fica fora da margem).

### Como escolher a forma de pagamento

A seção **Pagamento** define as parcelas, e é delas que saem as cobranças e os lembretes.
Embaixo aparece a prévia com as datas e a **Soma das parcelas**, que precisa fechar com o total.

| Forma | Quando usar |
|---|---|
| **À vista** | Um pagamento só, com uma data de vencimento |
| **Parcelado** | Parcelas iguais: mensais, a cada 15 dias ou semanais |
| **Entrada + parcelas** | Sinal no dia da venda e o restante parcelado |
| **Personalizado** | Datas e valores livres |

#### À vista

Escolha **À vista** e o **Vencimento**. Se o cliente já pagou, veja [a venda paga na hora](#como-registrar-uma-venda-paga-na-hora).

#### Parcelado

![Parcelado em 3x mensal](img/venda-pag-parcelado.png)

1. Escolha **Parcelado** e o **Número de parcelas** (até 24x).
2. Defina o **1º vencimento** (o app sugere daqui a um mês).
3. Escolha a **Frequência**: **Mensal**, **A cada 15 dias** ou **Semanal**.

O valor é dividido em partes iguais. Se sobrar centavo, ele vai nas primeiras parcelas.

#### Entrada + parcelas

![Entrada de R$ 40,00 já recebida e o restante em 2x](img/venda-pag-entrada.png)

1. Informe o **Valor da entrada**. Ela vence na data da venda.
2. Se o sinal já foi pago, deixe **Entrada já recebida** marcado e escolha **Recebido via** (Pix, dinheiro, cartão…).
3. Escolha as **Parcelas do restante**, o **1º vencimento** e a **Frequência**.

#### Personalizado

![Plano personalizado com a soma diferente do total](img/venda-pag-personalizado.png)

- Cada linha é uma parcela, com **data** e **valor**. **+ Parcela** adiciona uma; a lixeira remove.
- Se a soma não fechar com o total, ela fica vermelha e aparece **Ajustar última para fechar o total**, que joga a diferença na última parcela. A venda só é salva quando a soma fecha.
- Atalho: monte o plano em **Parcelado** ou **Entrada + parcelas** e toque em **Ajustar manualmente** para mudar só uma data ou um valor.
- No personalizado não existe "já recebi": registre o pagamento depois, na [página da venda](#como-registrar-um-pagamento-total-parcial-ou-de-uma-parcela).

### Como registrar uma venda paga na hora

![À vista com "Já recebi esse valor" marcado](img/venda-pag-avista.png)

1. Em **Pagamento**, escolha **À vista**.
2. Marque **Já recebi esse valor**.
3. Escolha **Recebido via** (Pix, dinheiro, cartão de crédito ou débito, transferência, boleto ou outro).
4. Toque em **Registrar venda**. A venda já nasce **Paga** e não gera cobrança.

Recebeu só um sinal? Use **Entrada + parcelas** com **Entrada já recebida** marcado.

### Como registrar um orçamento

1. Em **Situação**, escolha **Orçamento**.
2. Monte os itens e o pagamento como numa venda normal e salve.

Orçamentos **não contam** no faturamento, **não geram cobranças** e não entram nos lembretes. Eles ficam no filtro **Orçamentos** da tela Vendas.

![Filtro Orçamentos na tela Vendas](img/vendas-orcamentos.png)

O cliente fechou? Mude a situação para **Em produção**. Ou simplesmente registre o primeiro pagamento: o app transforma o orçamento em venda (**Em produção**) sozinho.

### Como acompanhar a situação do pedido

A situação mostra em que pé está o pedido:

**Orçamento** → **Em produção** → **Pronto** → **Entregue** (ou **Cancelado**)

- Toda venda nova começa como **Em produção**, a não ser que você escolha outra.
- Para mudar, use o seletor ao lado de **Editar**, no topo da página da venda. Salva na hora.
- Na lista de vendas, a etiqueta da situação aparece enquanto o pedido não foi entregue.
- **Orçamento** e **Cancelado** ficam fora do faturamento, das cobranças e dos lembretes.

### Como achar uma venda (filtros e busca)

![Lista de vendas com filtros e busca](img/vendas-lista.png)

- Filtros: **Em aberto** (padrão: ainda falta receber), **Atrasadas**, **Pagas**, **Todas**, **Orçamentos** e **Canceladas**.
- A busca procura no **título do pedido** e no **nome do cliente**, dentro do filtro escolhido.
- Cada linha mostra a data, o cliente, as etiquetas (situação e pagamento: **Pago**, **Parcial**, **Atrasado** ou **Em aberto**), o total e quanto ainda **falta**.
- O rodapé soma o total da lista e quanto está em aberto. A lista mostra as 300 vendas mais recentes; para as antigas, use a busca.

---

## Na página da venda

Toque em qualquer venda (na lista, no Início, em Cobranças ou na ficha do cliente) para abrir a página dela.

![Página da venda: resumo, parcelas e pagamentos recebidos](img/venda-detalhe.png)

- **Topo**: cliente (toque para abrir a ficha), data, canal, seletor de **situação**, **Editar** e a lixeira (excluir).
- **Resumo**: **Total**, **Recebido** e **Em aberto** (em vermelho se houver atraso), a barra de progresso e quantas parcelas já foram quitadas.
- **Parcelas**: valor, etiqueta (**Paga**, **Parcial**, **Atrasada · N dias**, **Vence hoje** ou **A vencer**), vencimento e, se foi paga em parte, quanto falta.
- **Pagamentos recebidos**: o histórico, com data, forma, parcela e observação.
- **Itens**, totais, custo estimado, margem e observações.

### Como registrar um pagamento (total, parcial ou de uma parcela)

1. Toque em **Registrar pagamento** (no resumo) ou em **Receber** (ao lado da parcela).
2. Confira o **Valor recebido**. Os atalhos preenchem para você: **Tudo em aberto** ou **Só esta parcela**.
3. Ajuste a **Data** (dá para lançar um pagamento de outro dia) e a **Forma**. O app lembra a última forma usada.
4. Em **Abater de**, deixe **Automático** ou escolha a parcela. Esse campo aparece quando há mais de uma parcela em aberto.
5. Se quiser, escreva uma **Observação** ("pagou metade, o resto dia 10"). Toque em **Confirmar**.

<p align="center">
  <img src="img/venda-receber.png" width="380" alt="Registrar pagamento no modo automático">
  &nbsp;
  <img src="img/venda-receber-parcela.png" width="380" alt="Pagamento parcial de R$ 50,00 direcionado para a parcela 4/4">
</p>

- **Pagou tudo**: use o atalho **Tudo em aberto**.
- **Pagou só uma parte**: digite o valor que entrou. A parcela fica **Parcial** (ou continua **Atrasada**, se já venceu) e mostra quanto falta.
- **Quer adiantar uma parcela específica**: em **Abater de**, escolha a parcela (ex.: a última).

No celular, o pagamento abre numa folha que sobe de baixo da tela:

<p align="center">
  <img src="img/celular-venda.png" width="260" alt="Página da venda no celular">
  &nbsp;
  <img src="img/celular-receber.png" width="260" alt="Registrar pagamento no celular">
</p>

#### Como o abatimento funciona

1. Um pagamento com parcela escolhida abate **primeiro dela**.
2. O que sobrar, ou o pagamento no **Automático**, quita primeiro a parcela em aberto **mais antiga**.
3. Os pagamentos são aplicados na ordem das datas.
4. O app não aceita receber **mais do que o saldo em aberto** da venda.

Exemplo (venda da imagem acima): a parcela 2/4 é de R$ 161,95 e o cliente pagou R$ 80,98.
A parcela mostra "pago R$ 80,98, falta R$ 80,97" e continua **Atrasada** até entrar o resto.
Se depois ele mandar R$ 100,00 no **Automático**, R$ 80,97 quitam a parcela 2 e os R$ 19,03 que sobram abatem da parcela 4.

> Lançou errado? Em **Pagamentos recebidos**, toque na lixeira do pagamento: o valor volta a constar em aberto. Depois lance de novo.

### Como cobrar pelo WhatsApp

1. Toque em **Cobrar no WhatsApp** (cobra a próxima parcela em aberto) ou em **WhatsApp** ao lado de qualquer parcela. O botão também está na tela Cobranças e no Início.
2. O WhatsApp abre na conversa do cliente com a mensagem pronta.
3. **Confira e toque em enviar.** O app não envia nada sozinho.
4. Quando o cliente pagar, volte e toque em **Receber**.

Exemplo de mensagem para uma parcela atrasada (modelo padrão):

```text
Oi, Henrique! Tudo bem?
O pagamento de R$ 80,97 (parcela 2/4) referente a "Action figure 18cm (resina) + 1" venceu em 14/10/2026 e ainda consta em aberto aqui.
Chave Pix: pix@exemplo.com
Se já tiver pago, me avisa que eu atualizo. Obrigado!
```

- Até o dia do vencimento, o app usa o modelo de **lembrete**; depois dele, o de **atraso**. Os dois podem ser [editados nas Configurações](#como-personalizar-as-mensagens-de-cobrança).
- O valor da mensagem é **o que falta** daquela parcela.
- A chave Pix vai junto quando está configurada.
- Se o cliente não tem telefone cadastrado, o WhatsApp abre para você escolher o contato.

### Como editar uma venda

1. Na página da venda, toque em **Editar**. O formulário abre preenchido.
2. Mude o que precisar (cliente, itens, valores, datas, parcelas) e toque em **Salvar alterações**.

- Os pagamentos já registrados **são mantidos** e reaplicados nas parcelas novas. O formulário avisa quanto já foi recebido.
- Vendas com mais de uma parcela abrem no modo **Personalizado**, com as datas e os valores atuais.
- O novo total não pode ficar menor que o já recebido. Se precisar, apague o pagamento antes.
- Na edição não existe "Já recebi": use **Registrar pagamento**.

### Como cancelar uma venda que já tem pagamento

![Venda cancelada: o valor recebido continua no caixa](img/venda-cancelada.png)

1. Na página da venda, mude a situação para **Cancelado**.
2. A venda sai das cobranças, do **Vendido** e dos lembretes, e não aceita mais pagamentos.
3. **O que já foi recebido continua no caixa**: segue no **Recebido** e no lucro do mês em que entrou, porque o dinheiro de fato entrou. O app avisa isso na tela.
4. **Devolveu o dinheiro ao cliente?** Em **Pagamentos recebidos**, toque na lixeira do pagamento. Aí ele sai do caixa.

> ⚠️ Prefira **cancelar** a **excluir**. A lixeira no topo da venda apaga tudo (itens, parcelas **e pagamentos**) e o histórico se perde.

---

## Cobranças

A tela **Cobranças** é a sua lista de trabalho: quem deve, quanto e desde quando.

![Tela Cobranças com os totais, as abas e as parcelas atrasadas](img/cobrancas.png)

- Os quadros do topo somam **Total em aberto**, **Atrasado**, **Vence hoje** e **Próximos 7 dias**.
- As abas filtram a lista: **Todas**, **Atrasadas**, **Hoje**, **Próximos 7 dias** e **Contas a pagar**, cada uma com a contagem.
- Em **Todas**, as parcelas vêm em grupos (Atrasadas, Vencem hoje, Próximos 7 dias, Mais adiante), com o total de cada grupo. No fim aparecem **Suas contas a pagar (7 dias)**.
- Cada linha mostra o cliente, a etiqueta (ex.: **Atrasada · 44 dias**), o pedido e a parcela, o vencimento e quanto falta. Toque no nome para abrir a venda.
- Orçamentos e vendas canceladas não aparecem aqui.

### Como cobrar os atrasados

1. Abra **Cobranças** (ou toque em **Cobrar →** no Início, ou na notificação da manhã).
2. Comece pela aba **Atrasadas**.
3. Em cada cliente, toque em **WhatsApp**, confira a mensagem e envie.
4. Quando o dinheiro cair, toque em **Receber** e confirme o valor.
5. Depois, passe por **Hoje** e **Próximos 7 dias** e mande um lembrete antes de vencer.

<p align="center"><img src="img/celular-cobrancas-lista.png" width="280" alt="Cobranças no celular com os botões WhatsApp e Receber"></p>

### Como ver suas contas a pagar

A aba **Contas a pagar** lista os seus gastos ainda não pagos, vencidos ou que vencem nos próximos 30 dias (como as parcelas de uma impressora).

![Aba Contas a pagar](img/cobrancas-pagar.png)

- Etiquetas: **Vencida**, **Vence hoje** ou **A pagar**.
- Pagou? Toque em **Pagar**. O gasto passa a contar no caixa.

---

## Clientes

### Como cadastrar um cliente

1. **Clientes → Novo cliente** (ou **+ → Novo cliente** no celular, ou **Novo** dentro da nova venda).
2. Preencha o **Nome** e o **WhatsApp com DDD**. É ele que faz o botão de cobrança abrir direto na conversa.
3. Se quiser: **Instagram**, **E-mail**, **Cidade** e **Observações** (ex.: "prefere retirar no sábado").
4. Toque em **Salvar**.

### Como ver o histórico e quanto cada um deve

![Lista de clientes com total comprado e quanto cada um deve](img/clientes.png)

- A lista mostra quanto cada cliente já comprou, quantos pedidos fez, a data do último e quanto **deve**. Quem tem parcela atrasada ganha a etiqueta vermelha "R$ … atrasado".
- A busca aceita **nome**, **telefone** ou **@ do Instagram**.

![Ficha do cliente com totais, pedidos e contato](img/cliente-detalhe.png)

- A ficha mostra **Total comprado**, **Pedidos**, **Em aberto** e **Atrasado**, a lista de pedidos e o contato.
- Botões: **WhatsApp** (abre a conversa), **Editar**, **Nova venda** (já com o cliente escolhido) e a lixeira.
- Os totais não contam orçamentos nem vendas canceladas.
- Excluir um cliente não apaga as vendas dele: elas ficam "Sem cliente".

---

## Gastos

![Tela Gastos com os totais do mês, a lista por dia e a divisão por categoria](img/gastos.png)

### Como registrar um gasto

1. **Gastos → Novo gasto** (ou **+ → Novo gasto** no celular).
2. Preencha **Descrição** (ex.: "PLA preto 1kg"), **Valor** e **Data**.
3. Escolha a **Categoria**. Para criar uma nova, use **+ Nova categoria…** no fim da lista.
4. **Fornecedor / loja** e **Forma de pagamento** são opcionais.
5. **Já está pago**: deixe marcado se já pagou. Desmarque para uma conta que ainda vai vencer (ex.: a conta de luz): ela vai para **Contas a pagar** e entra no lembrete diário no dia do vencimento.
6. Toque em **Salvar**.

<p align="center"><img src="img/celular-novo-gasto.png" width="280" alt="Novo gasto no celular"></p>

Categorias que já vêm prontas: Filamento, Resina, Peças e manutenção, Equipamentos, Energia elétrica, Embalagens,
Frete e envio, Marketing e anúncios, Taxas e tarifas, Ferramentas e software e Outros.

### Como registrar uma compra parcelada

Exemplo: uma impressora de R$ 3.499,00 em 10x no cartão.

![Compra parcelada em 10x com a 1ª parcela já paga](img/gasto-parcelado.png)

1. Em **Novo gasto**, preencha a descrição, o valor e a **Data da 1ª parcela**.
2. Marque **Compra parcelada** e escolha o número de **Parcelas** (de 2x a 48x).
3. Em **O valor informado é**, diga se digitou **o total da compra** ou **o valor de cada parcela**.
4. Marque **Já paguei a 1ª parcela** se for o caso. A 1ª fica paga, as seguintes com data até hoje também, e as outras vão para **Contas a pagar**.
5. Confira a frase de resumo (ex.: "10x de R$ 349,90 · de 27/11/2026 até 27/08/2027 · total R$ 3.499,00. 1 fica paga…") e salve.

O app cria uma parcela por mês, e cada uma aparece no mês dela.
Editar uma parcela muda só aquela parcela. Para apagar a compra inteira, abra uma das parcelas e use **Todas as parcelas**.

### Pago × a pagar

- Os quadros do topo mostram **Total do mês**, **Pago** e **A pagar**.
- O botão ao lado de cada gasto alterna entre **Pagar** e **Pago** com um toque.
- Toque no gasto para editar ou excluir.
- Use as setas **‹ ›** para trocar de mês e o filtro de categoria para ver só, por exemplo, Filamento.
- O quadro **Por categoria** mostra a divisão do mês (pagos e a pagar).

> 💡 No **Início**, só os gastos **pagos** entram no lucro, no mês da **data** do gasto.
> Na imagem acima, o mês tem R$ 719,70 em gastos, mas só R$ 369,80 estão pagos: é esse o valor que aparece nos Resultados.

---

## Produtos

O catálogo deixa a venda mais rápida (preço e custo preenchidos sozinhos) e mostra a margem de cada item.

![Catálogo de produtos com preço, custo, margem, gramas e tempo de impressão](img/produtos.png)

### Como cadastrar um produto

1. **Produtos → Novo produto** (ou **+ → Novo produto** no celular).
2. Preencha **Nome** e **Categoria** (ex.: Decoração, Brindes; o app sugere as que você já usou).
3. Informe o **Preço de venda** e o **Custo estimado** por unidade (material, energia e extras). A **margem** aparece na hora.
   Não sabe o custo? Toque em **Calcular custo**, embaixo do campo, para abrir a [calculadora](#calculadora-de-custo) com os dados do produto.
4. Preencha **Filamento (g)** e **Tempo de impressão** (horas e minutos).
5. **Descrição** é opcional. Toque em **Salvar**.

<p align="center"><img src="img/produto-editar.png" width="400" alt="Formulário de produto"></p>

- Margem = (preço − custo) ÷ preço.
- Cada cartão mostra preço, custo, margem, gramas, tempo e quantas unidades já foram vendidas (e quanto renderam).
- Para editar, toque no lápis do cartão. A busca procura no nome e na categoria.
- Parou de fazer um item? Desmarque **Ativo no catálogo**: ele some da nova venda, mas continua no histórico (filtro **Todos**). **Excluir** apaga o cadastro, e as vendas antigas mantêm o item pelo nome.

---

## Calculadora de custo

Descubra quanto custa imprimir cada peça e por quanto vender, já contando as taxas de onde você vende.
Abra pelo menu **Calculadora**, pelo botão **Calculadora** na tela Produtos ou por **Calcular custo** dentro de um produto.

![Calculadora: dados da impressão, acabamento e o custo por peça com a composição](img/calculadora.png)

### Como calcular o custo de uma peça

1. Em **Impressão**, copie do fatiador (Bambu Studio, Cura, PrusaSlicer…) os **gramas** e o **tempo** da impressão.
   O **Preço do kg** já vem com o seu padrão; troque se for outro rolo.
2. Peça multicor? Toque em **Outro filamento (multicor)** e informe os gramas de cada cor.
3. Várias peças na mesma mesa? Informe os gramas e o tempo **da mesa inteira** e, em **Peças na mesa**, quantas saem. A calculadora divide tudo por peça.
4. Em **Acabamento e extras**, informe os valores **de cada peça**:
   - **Seu tempo**: tirar suporte, lixar, pintar, embalar;
   - **Valor da sua hora**;
   - **Extras**: embalagem, tinta, ímãs, argolas….
5. O quadro **Custo por peça** atualiza na hora e mostra de onde vem cada real:

| Parte | Como é calculada |
|---|---|
| **Filamento** | gramas × preço do kg (somando todas as cores) |
| **Energia** | potência da impressora × horas × tarifa do kWh |
| **Desgaste da impressora** | horas × (preço da impressora ÷ vida útil em horas) |
| **Margem para falhas** | % sobre filamento + energia + desgaste, para cobrir as impressões que dão errado |
| **Mão de obra** | seu tempo × valor da sua hora |
| **Extras** | o valor informado |

> 💡 No exemplo, o catálogo dizia que o vaso custava R$ 11,50, só de material.
> Somando desgaste da impressora, seu tempo e embalagem, o custo real é **R$ 26,69**.

### Como chegar no preço de venda

![Venda num marketplace: taxas de 20% + R$ 4,00 e o lucro com o preço de R$ 49,90](img/calculadora-venda.png)

1. Em **Venda**, defina a **Margem de lucro**: quanto do preço fica para você depois de pagar custos e taxas. Com 50%, metade do preço é lucro.
2. Vende em marketplace ou no cartão? Informe as **Taxas sobre o preço** (comissão, taxa do cartão, imposto) e a **Taxa fixa por venda**, se houver. Confira os valores atuais na sua plataforma.
3. O **Preço sugerido** cobre custo e taxas e deixa a margem escolhida. **Usar R$ …,90 como preço** arredonda para cima até terminar em ,90.
4. Já tem um preço? Digite em **Seu preço de venda**. O quadro mostra as **Taxas da venda** e o **Lucro por peça** com esse preço. Se ele não cobrir os custos, aparece **Esse preço dá prejuízo**.

No exemplo, o vaso vendido a R$ 49,90 num marketplace com 20% + R$ 4,00 deixa só **R$ 9,23** de lucro (18,5%).
Para manter 50% de margem lá, o preço teria que ser R$ 102,30.

### Como ajustar a impressora e salvar seus padrões

Em **Impressora e energia**, toque em **Ajustar**:

- **Tarifa de energia (kWh)**: na conta de luz, divida o valor total pelos kWh consumidos.
- **Potência média**: o consumo médio imprimindo (bico e mesa aquecidos), não a potência máxima da fonte. Se tiver uma tomada medidora, use o valor dela.
- **Preço da impressora** e **Vida útil** (em horas): viram o **desgaste por hora**.
- **Margem para falhas**: comece com 10% e ajuste conforme as suas falhas reais.

**Salvar como padrão** guarda o preço do filamento, a energia, a impressora, as falhas, o valor da sua hora, as taxas e a margem.
Da próxima vez, a calculadora já abre com esses valores.

### Como salvar o resultado no catálogo

- **Salvar como produto**: escolha **Produto novo** (e digite o nome) ou **Atualizar um produto**. O app grava o preço (o seu ou o sugerido), o custo por peça, os gramas e o tempo por peça.
- Abriu pelo **Calcular custo** de um produto? A calculadora já vem com os gramas, o tempo e o preço dele, e o botão vira **Atualizar “nome do produto”**.
- Depois disso, numa [nova venda](#como-lançar-itens-desconto-e-frete) com esse produto, preço e custo vêm preenchidos e a margem da venda fica certa.

<p align="center"><img src="img/celular-calculadora.png" width="280" alt="Calculadora no celular: o custo por peça logo abaixo dos dados da impressão"></p>

---

## Campanhas no Instagram

Divulgue suas peças para quem mora perto com o **Turbinar publicação** do Instagram.
O app monta a campanha (objetivo, região, público, orçamento e legenda) e mostra o passo a passo exato.
Depois, ele conta quantas vendas, clientes novos e quanto de retorno o anúncio trouxe.

> O pagamento e a ativação do anúncio acontecem no app do Instagram. O Gestão 3D prepara tudo e acompanha os resultados.

![Campanhas: totais, uma campanha encerrada, próximas datas e dicas](img/campanhas.png)

### Antes da primeira campanha

- Em **Configurações → Negócio**, preencha **Cidade onde você vende**, **WhatsApp do negócio** e **Instagram** (veja [as configurações](#nome-do-negócio-chave-pix-e-antecedência-dos-lembretes)). Eles entram no público e nas legendas.
- Para turbinar, o Instagram precisa ser uma **conta profissional**, que é gratuita.

### Como criar uma campanha

1. **Campanhas → Nova campanha**. Também dá para tocar em **Criar** ao lado de uma data comemorativa: a campanha já vem com nome e datas.
2. **O que divulgar**: escolha o produto do catálogo. O nome da campanha é preenchido sozinho.
3. **Objetivo**:
   - **Mais mensagens**: as pessoas chamam no Direct ou no WhatsApp. É o melhor para vender na região;
   - **Mais visitas ao perfil**: para ganhar seguidores;
   - **Mais visitas ao site**: leva para um link que você escolhe.
4. **Público na sua região**: cidade, raio (ex.: 15 km ao redor), idade e interesses. Os interesses são sugeridos pela categoria do produto. Toque para ligar ou desligar, ou adicione outros.
5. **Orçamento e duração**: valor por dia, quantos dias e quando começa. Comece com R$ 10 por dia por 5 a 7 dias.
6. **Texto da publicação**: escolha **Oferta**, **Presente** ou **Agenda aberta** e ajuste do seu jeito. O texto já traz o produto, o preço, a cidade, seu WhatsApp ou @ e hashtags da cidade.
7. Confira o **Resumo**, com o investimento previsto e **quantas peças pagam o anúncio** (pelo lucro do catálogo). Toque em **Criar campanha**.

![Nova campanha: produto, objetivo e o resumo com o investimento](img/campanha-nova.png)

![Orçamento, duração e as sugestões de texto](img/campanha-texto.png)

### Como turbinar no Instagram

A página da campanha mostra o **passo a passo no Instagram** com os valores dela:

1. Publique a foto ou o vídeo da peça com a legenda (**Copiar legenda**).
2. Toque em **Turbinar publicação**.
3. Escolha o **objetivo** da campanha.
4. Em **Público**, escolha **Criar seu próprio**: cidade + raio, idade e interesses (**Copiar interesses**).
5. Informe o **orçamento** e a **duração**.
6. Revise e **pague no próprio Instagram** (Pix ou cartão).

No fim, há uma **resposta pronta** para quem chamar (**Copiar resposta**). Os nomes das opções podem variar um pouco conforme a versão do app do Instagram.

![Página da campanha: passo a passo e o retorno](img/campanha-detalhe.png)

### Como marcar as vendas que vieram do anúncio

- Na campanha, toque em **Registrar venda**: a nova venda já vem com a campanha marcada, o canal Instagram e o produto.
- Ou, em qualquer venda, escolha a campanha em **Veio de uma campanha?**.

<p align="center"><img src="img/venda-campanha.png" width="420" alt="Campo Veio de uma campanha? na nova venda"></p>

### Como saber se o anúncio valeu a pena

O quadro **Retorno da campanha** mostra:

- **Retorno**: lucro das vendas marcadas (preço − custo dos itens) menos o valor do anúncio;
- **Vendas** e **Clientes novos** (quem fez a primeira compra por causa da campanha);
- **Vendas por R$ 1 investido** e **Custo por cliente novo**.

Em **Números do Instagram**, copie da tela de resultados do anúncio **Quanto o Instagram cobrou**, o **Alcance** e as **Conversas iniciadas** (ou visitas e cliques, conforme o objetivo).
Com eles aparece também o **custo por conversa**.

**Lançar em Gastos** registra o valor em "Marketing e anúncios", já pago, para o anúncio entrar no lucro do mês. Se depois você corrigir quanto o Instagram cobrou, o gasto acompanha.

> 💡 No exemplo: R$ 68,40 de anúncio trouxeram 2 vendas (R$ 149,70), 1 cliente novo e **R$ 46,80** de retorno, com R$ 4,56 por conversa.

<p align="center"><img src="img/celular-campanha.png" width="280" alt="Campanha no celular: passo a passo para turbinar"></p>

### Datas comemorativas e dicas

- **Próximas datas para vender** lista datas como Natal, Dia das Mães e Dia dos Namorados, com o dia para começar a anunciar (3 semanas antes). **Criar** já abre a campanha com nome e datas.
- **Dicas para vender na sua região** resume o que mais funciona: vídeo do processo, falar da cidade, começar pequeno, responder rápido e marcar as vendas.

---

## Configurações

### Nome do negócio, chave Pix e antecedência dos lembretes

![Configurações do negócio](img/config-negocio.png)

- **Nome do negócio**: aparece no menu, nas mensagens (`{loja}`) e no título das notificações.
- **Chave Pix**: vai junto nas mensagens de cobrança.
- **Avisar com quantos dias de antecedência** (de 0 a 30; o padrão é 3): parcelas que vencem dentro desse prazo entram no lembrete diário.
- **Cidade onde você vende**, **WhatsApp do negócio** e **Instagram**: usados nas [campanhas](#campanhas-no-instagram), no público, nas legendas e nas hashtags.

Toque em **Salvar**.

### Como personalizar as mensagens de cobrança

![Modelos de mensagem com prévia](img/config-mensagens.png)

Existem dois modelos:

- **Lembrete**: usado antes ou no dia do vencimento;
- **Cobrança de parcela atrasada**: usado depois do vencimento.

Escreva do seu jeito e use os marcadores. O app troca cada um pelos dados da cobrança:

| Marcador | Vira |
|---|---|
| `{cliente}` | Primeiro nome do cliente |
| `{valor}` | Valor em aberto da parcela |
| `{vencimento}` | Data de vencimento |
| `{parcela}` | "(parcela 2/3)" quando é parcelado; fica vazio no à vista |
| `{pedido}` | Título da venda |
| `{pix}` | "Chave Pix: …" (se a chave estiver configurada) |
| `{loja}` | Nome do seu negócio |

- A **Prévia** mostra o resultado enquanto você digita.
- Se uma linha ficar vazia por causa de um marcador (ex.: `{pix}` sem chave cadastrada), ela some da mensagem.
- **Padrão** volta ao texto original. No fim, toque em **Salvar mensagens**.

### Como ativar as notificações no celular

![Lembretes automáticos: botão para ativar as notificações](img/config-notificacoes.png)

1. **No aparelho que vai receber** (celular, computador ou os dois), abra **Configurações → Lembretes automáticos**.
2. Toque em **Ativar notificações neste dispositivo** e permita quando o navegador perguntar.
3. Aparece **Ativas neste dispositivo**. Toque em **Enviar teste**: todos os aparelhos ativados recebem o resumo de agora (ou "Notificações ativadas ✅", se não houver nada pendente).
4. Repita em cada aparelho. A lista **Dispositivos que recebem lembretes** mostra todos, e a lixeira remove um. **Desativar aqui** desliga só o aparelho atual.

- **iPhone**: instale o app na Tela de Início e ative **abrindo pelo ícone** (iOS 16.4 ou mais novo). Pelo Safari comum não funciona.
- As notificações precisam do app publicado na internet (endereço com **https**).
- Apareceu "Bloqueadas no navegador"? Libere as notificações do site nas configurações do navegador ou do celular e tente de novo.

### Tema claro ou escuro

Escolha **Claro**, **Escuro** ou **Auto** (segue o celular ou o computador) em **Configurações → Aparência**,
no rodapé do menu lateral ou no **Menu** do celular. A escolha vale para o aparelho em que você está.

<p align="center"><img src="img/celular-inicio-escuro.png" width="260" alt="Início no tema escuro"></p>

### Como trocar a senha e os dados de acesso

![Sua conta: nome, e-mail e troca de senha](img/config-conta.png)

- **Seu nome** e **E-mail de acesso** → **Salvar dados**.
- **Senha atual**, **Nova senha** (mínimo de 8 caracteres) e **Confirmar** → **Alterar senha**.
- Trocar a senha **desconecta os outros aparelhos**: entre neles de novo com a senha nova. Use isso se perder o celular ou se alguém souber a senha.

### Como fazer backup

Em **Configurações → Backup dos dados**, toque em **Baixar backup**. Vem um arquivo `gestao3d-backup-AAAA-MM-DD.json`
com clientes, produtos, vendas, parcelas, pagamentos, gastos, campanhas e configurações (sem senhas; valores em centavos).

- Faça uma vez por mês e guarde no Google Drive ou no computador.
- O app ainda não importa esse arquivo de volta. Ele é uma cópia de segurança: para restaurar, é preciso ajuda técnica.

---

## Lembrete diário automático

Todo dia, **por volta das 8h (horário de Brasília)**, o app manda **uma** notificação para os aparelhos ativados com o resumo do dia. Exemplo:

```text
Você tem cobranças atrasadas · Camadas Ateliê 3D
2 atrasadas (R$ 150,00) · 1 vence hoje (R$ 49,90) · 3 vencem em até 3 dias (R$ 210,00) · 1 conta a pagar
```

- Entram as parcelas **atrasadas**, as que **vencem hoje**, as que vencem nos próximos dias (o prazo de [antecedência](#nome-do-negócio-chave-pix-e-antecedência-dos-lembretes)) e as suas **contas a pagar** vencidas ou do dia.
- O título destaca o mais urgente: "Você tem cobranças atrasadas", "Cobranças para hoje", "Contas a pagar hoje" ou "Próximas cobranças".
- Tocar na notificação abre **Cobranças**.
- Sem nada pendente, não chega notificação. É bom sinal.
- Chega no máximo um resumo por dia.
- Para funcionar, as notificações precisam estar [ativadas no aparelho](#como-ativar-as-notificações-no-celular). O horário é definido na publicação do app (veja o [README do projeto](../../README.md)).

Dentro do app, os avisos aparecem sempre: o número vermelho em **Cobranças** e a faixa vermelha no **Início**.

---

## Boas práticas: roteiro semanal

| Quando | O que fazer | Onde |
|---|---|---|
| **Todo dia** (2 minutos) | Ler a notificação das 8h, cobrar pelo WhatsApp quem está atrasado ou vence hoje e tocar em **Receber** quando o dinheiro cair | Cobranças |
| **Na hora da venda** | Registrar a venda com o canal e marcar o que já foi recebido (à vista ou entrada) | **+ → Nova venda** |
| **Na hora do gasto** | Registrar filamento, peças e embalagens; contas futuras com **Já está pago** desmarcado | **+ → Novo gasto** |
| **Segunda-feira** | Ver **Próximos 7 dias** e mandar lembrete antes de vencer; conferir as **Contas a pagar** da semana | Cobranças |
| **Durante a semana** | Atualizar a situação dos pedidos: Em produção → Pronto → Entregue | Página da venda |
| **Sexta-feira** | Rever os **Orçamentos** parados e chamar os clientes; conferir **Vendas → Em aberto** | Vendas |
| **3 semanas antes de cada data comemorativa** | Criar e turbinar uma campanha; no fim, copiar os números do Instagram e **Lançar em Gastos** | Campanhas |
| **Fim do mês** | Ver o lucro do mês, os gastos por categoria e os produtos e canais que mais venderam; rever preços e custos na **Calculadora** e no catálogo; **baixar o backup** | Início, Calculadora, Produtos, Configurações |

Dicas que fazem diferença:

- **Cadastre o WhatsApp de todo cliente**: a cobrança vira um toque.
- **Preencha o custo dos produtos**: a margem de cada venda aparece sozinha. Use a **Calculadora** para chegar no custo real, com desgaste da impressora, seu tempo e falhas.
- **Sempre informe o canal da venda**: no fim do mês você sabe onde vale investir em divulgação.
- **Lance o pagamento com a data certa**: o lucro de cada mês depende disso.
- **Use a observação do pagamento** para lembrar combinados ("pagou metade, o resto dia 10").
- **Cancele em vez de excluir**: o histórico fica guardado.

---

## Dúvidas rápidas

**O cliente pagou um valor diferente da parcela.**
Registre o valor que entrou. O app abate e mostra o que falta (veja [Como o abatimento funciona](#como-o-abatimento-funciona)).

**Lancei um pagamento errado.**
Na página da venda, em **Pagamentos recebidos**, toque na lixeira e lance de novo.

**Como sei se o meu preço dá lucro?**
Em **Produtos**, abra o produto e toque em **Calcular custo**. Informe as taxas de onde você vende e confira o **Lucro por peça** (veja [Como chegar no preço de venda](#como-chegar-no-preço-de-venda)).

**Como sei se o anúncio do Instagram valeu a pena?**
Marque a campanha em cada venda que veio dele e copie os números do Instagram na página da campanha. O **Retorno** mostra o lucro das vendas menos o anúncio (veja [Como saber se o anúncio valeu a pena](#como-saber-se-o-anúncio-valeu-a-pena)).

**Por que o "Vendido" do mês é diferente do "Recebido"?**
Vendido é a soma dos pedidos feitos no mês. Recebido é o dinheiro que entrou no mês, de vendas de qualquer época.

**Por que um gasto não entrou no lucro?**
Ele está como **a pagar**. Quando pagar, toque em **Pagar** ao lado dele (na tela Gastos ou em Contas a pagar).

**O botão do WhatsApp abriu sem o contato.**
O cliente está sem telefone. Edite o cadastro e coloque o WhatsApp com DDD.

**Não recebo as notificações.**
Ative em **cada** aparelho e toque em **Enviar teste**. No iPhone, abra o app pelo ícone da Tela de Início.
Confira também se as notificações do navegador ou do app estão liberadas no celular.

**Esqueci a senha.**
Quem cuida da instalação gera uma nova com `npm run senha` (veja o [README do projeto](../../README.md)).
