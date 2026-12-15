# Business Context

## The company

Vitriol is a product distributor: it buys goods from suppliers and sells them to resellers
and end customers, both companies (PJ) and individuals (PF). Sales are negotiated, not
listed: a salesperson prepares a quote, the customer pushes back on price, quantity or
conditions, and the final agreed version becomes an order.

## The core flow

```
customer asks → quote v1 (draft) → sent as PDF → customer negotiates
            → quote v2 (new version) → sent → approved
            → sales order → stock goes out → delivery
```

Each version is a snapshot of what was offered. The company wants to look back at a
customer's history and see every offer made, not just the last one.

## Glossary (pt-BR → English, as used in code)

| Portuguese (UI) | English (code) | Notes |
|---|---|---|
| Orçamento | Quote | The negotiation thread with a customer |
| Versão do orçamento | QuoteVersion | Immutable snapshot of items and conditions |
| Item do orçamento | QuoteItem | Product, quantity, unit price, discount |
| Pedido de venda | SalesOrder | Created when a version is approved |
| Produto | Product | SKU, name, unit, base price |
| Estoque | Stock | Derived from movements |
| Movimentação de estoque | StockMovement | In, out, adjustment; with reason and author |
| Cliente | Customer | PJ (CNPJ) or PF (CPF) |
| Vendedor | Salesperson | A user role |
| Administrador | Admin | A user role |
| Condição de pagamento | Payment terms | Free text in the MVP unless the sample says otherwise |
| Validade | Validity | Date until which the quote holds |
| Desconto | Discount | Per item and/or on the total — pending sample |
| Frete | Freight | Pending sample |

## Open questions for the owner

Captured in [CONTEXT.md](../for-claude/CONTEXT.md) under "Open product questions". The
most important one is the sample of the quote document sent today, which fixes the PDF
layout and the quote fields.
