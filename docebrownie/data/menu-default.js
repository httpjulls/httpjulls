/* Cópia de segurança do cardápio (usada se data/menu.json não puder ser carregado) */
window.DB_DEFAULT_MENU = {
  "version": 1,
  "updatedAt": "2026-12-12T12:00:00.000Z",
  "settings": {
    "whatsapp": "5521983780750",
    "instagram": "docebrownie.confeitaria",
    "agreementText": "Ao fazer seu pedido, você declara que leu e está de acordo com todas as regras de encomenda acima."
  },
  "rules": [
    {
      "title": "Antecedência",
      "text": "Encomendas devem ser feitas com no mínimo 3 dias de antecedência. Para festas e kits maiores, recomendamos 7 dias. Datas especiais esgotam rápido!"
    },
    {
      "title": "Sinal de 50%",
      "text": "A encomenda só é confirmada após o pagamento de 50% do valor total. O restante é pago na retirada ou na entrega."
    },
    {
      "title": "Sinal não reembolsável",
      "text": "Em caso de desistência ou cancelamento, o valor do sinal não é devolvido, pois os ingredientes já foram separados para você."
    },
    {
      "title": "Alterações",
      "text": "Mudanças de sabor, quantidade ou data podem ser feitas até 48h antes da entrega, sujeitas à disponibilidade da agenda."
    },
    {
      "title": "Retirada & entrega",
      "text": "Horário de retirada combinado no momento do pedido. Entregas têm taxa calculada conforme a região. Atrasos na retirada não geram reembolso."
    },
    {
      "title": "Pagamento",
      "text": "Aceitamos Pix, transferência e dinheiro (na retirada). Envie o comprovante do sinal pelo WhatsApp para garantir sua data."
    }
  ],
  "categories": [
    {
      "id": "brownies",
      "name": "Brownies",
      "icon": "brownie"
    },
    {
      "id": "bolos",
      "name": "Bolos & Tortas",
      "icon": "cake"
    },
    {
      "id": "sacoles",
      "name": "Sacolés Gourmet",
      "icon": "sacole"
    },
    {
      "id": "docinhos",
      "name": "Docinhos",
      "icon": "docinho"
    },
    {
      "id": "presentes",
      "name": "Kits & Presentes",
      "icon": "box"
    }
  ],
  "products": [
    {
      "id": "brownie-tradicional",
      "category": "brownies",
      "name": "Brownie Tradicional",
      "description": "Casquinha crocante, miolo úmido e muito chocolate meio amargo. O clássico que deu nome à casa.",
      "price": 10,
      "unit": "unidade",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "Mais pedido",
      "image": "",
      "illustration": "brownie",
      "available": true
    },
    {
      "id": "brownie-recheado",
      "category": "brownies",
      "name": "Brownie Recheado",
      "description": "Nosso brownie aberto ao meio e recheado generosamente. Escolha o seu recheio favorito.",
      "price": 14,
      "unit": "unidade",
      "optionsLabel": "Recheio",
      "options": [
        {
          "name": "Ninho",
          "price": null
        },
        {
          "name": "Nutella",
          "price": null
        },
        {
          "name": "Doce de leite",
          "price": null
        },
        {
          "name": "Brigadeiro",
          "price": null
        },
        {
          "name": "Ninho com Nutella",
          "price": null
        }
      ],
      "badge": "",
      "image": "",
      "illustration": "brownie",
      "available": true
    },
    {
      "id": "brownie-pote",
      "category": "brownies",
      "name": "Brownie no Pote",
      "description": "Camadas de brownie, creme e calda em um pote de 250 ml. Para comer de colherada.",
      "price": 18,
      "unit": "pote 250 ml",
      "optionsLabel": "Sabor",
      "options": [
        {
          "name": "Ninho com morango",
          "price": null
        },
        {
          "name": "Brigadeiro",
          "price": null
        },
        {
          "name": "Doce de leite",
          "price": null
        }
      ],
      "badge": "Novo",
      "image": "",
      "illustration": "pote",
      "available": true
    },
    {
      "id": "caixa-brownies",
      "category": "brownies",
      "name": "Caixinha com 6 Brownies",
      "description": "Seis brownies tradicionais em uma caixinha delicada com laço. Perfeita para presentear.",
      "price": 55,
      "unit": "caixa c/ 6",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "",
      "image": "",
      "illustration": "box",
      "available": true
    },
    {
      "id": "bolo-molhadinho",
      "category": "bolos",
      "name": "Bolo de Chocolate Molhadinho",
      "description": "Massa fofinha de cacau, bem molhadinha, coberta com ganache brilhante e granulado belga.",
      "price": 95,
      "unit": "bolo",
      "optionsLabel": "Tamanho",
      "options": [
        {
          "name": "1 kg",
          "price": 95
        },
        {
          "name": "1,5 kg",
          "price": 142.5
        },
        {
          "name": "2 kg",
          "price": 190
        }
      ],
      "badge": "",
      "image": "",
      "illustration": "cake",
      "available": true
    },
    {
      "id": "torta-brownie-morango",
      "category": "bolos",
      "name": "Torta Brownie com Morangos",
      "description": "Base de brownie, creme de baunilha e morangos frescos. Serve de 12 a 15 fatias.",
      "price": 130,
      "unit": "torta",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "Especial",
      "image": "",
      "illustration": "torta",
      "available": true
    },
    {
      "id": "bolo-vulcao",
      "category": "bolos",
      "name": "Bolo Vulcão",
      "description": "Bolo de chocolate com cobertura que escorre pelas laterais. Acompanha bisnaga extra de calda.",
      "price": 70,
      "unit": "unidade",
      "optionsLabel": "Cobertura",
      "options": [
        {
          "name": "Brigadeiro",
          "price": null
        },
        {
          "name": "Ninho",
          "price": null
        },
        {
          "name": "Doce de leite",
          "price": null
        }
      ],
      "badge": "",
      "image": "",
      "illustration": "cake",
      "available": true
    },
    {
      "id": "sacole-brownie",
      "category": "sacoles",
      "name": "Sacolé Brownie Cremoso",
      "description": "Creme de chocolate com pedacinhos de brownie. Gelado, cremoso e viciante.",
      "price": 8,
      "unit": "unidade",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "Mais pedido",
      "image": "",
      "illustration": "sacole",
      "available": true
    },
    {
      "id": "sacole-ninho-morango",
      "category": "sacoles",
      "name": "Sacolé Ninho com Morango",
      "description": "Creme de leite Ninho com geleia artesanal de morango.",
      "price": 8,
      "unit": "unidade",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "",
      "image": "",
      "illustration": "sacole",
      "available": true
    },
    {
      "id": "kit-sacoles",
      "category": "sacoles",
      "name": "Kit 10 Sacolés",
      "description": "Monte o seu kit com 10 sacolés gourmet nos sabores que preferir (conte pra gente na observação).",
      "price": 70,
      "unit": "kit c/ 10",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "",
      "image": "",
      "illustration": "sacole",
      "available": true
    },
    {
      "id": "brigadeiro-gourmet",
      "category": "docinhos",
      "name": "Brigadeiro Gourmet",
      "description": "Feito com chocolate belga e finalizado à mão. Ideal para festas e mesas de doces.",
      "price": 180,
      "unit": "cento",
      "optionsLabel": "Sabor",
      "options": [
        {
          "name": "Tradicional",
          "price": null
        },
        {
          "name": "Ninho",
          "price": null
        },
        {
          "name": "Pistache",
          "price": null
        },
        {
          "name": "Sortidos",
          "price": null
        }
      ],
      "badge": "",
      "image": "",
      "illustration": "docinho",
      "available": true
    },
    {
      "id": "bombom-morango",
      "category": "docinhos",
      "name": "Bombom de Morango",
      "description": "Morango fresco envolto em brigadeiro branco e banhado no chocolate.",
      "price": 9,
      "unit": "unidade",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "",
      "image": "",
      "illustration": "docinho",
      "available": true
    },
    {
      "id": "caixa-doce-afeto",
      "category": "presentes",
      "name": "Caixa Doce Afeto",
      "description": "2 brownies recheados, 4 brigadeiros, 2 bombons e um cartãozinho escrito à mão.",
      "price": 89,
      "unit": "caixa",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "Presente",
      "image": "",
      "illustration": "box",
      "available": true
    },
    {
      "id": "kit-cafe-tarde",
      "category": "presentes",
      "name": "Kit Café da Tarde",
      "description": "Fatia de bolo, brownie no pote, docinhos e uma caneca Doce Brownie. Um carinho em forma de caixa.",
      "price": 120,
      "unit": "kit",
      "optionsLabel": "Opção",
      "options": [],
      "badge": "",
      "image": "",
      "illustration": "box",
      "available": false
    }
  ]
};
