/**
 * Copy for the restructured marketplace (home sections, shared labels, quote request,
 * product-page extras, policy placeholders). Factual only: no statistics, reviews,
 * response times or legal text are invented here.
 */
export interface StoreCopy {
  /** Shared labels — use these everywhere so the wording stays consistent. */
  labels: {
    buyNow: string;
    requestQuote: string;
    requestRentalQuote: string;
    viewDetails: string;
    addToCart: string;
    startingFrom: string;
    customOrder: string;
    demoProduct: string;
    comingSoon: string;
    contact: string;
    whatsapp: string;
    callUs: string;
    emailUs: string;
    downloadCatalog: string;
    handledBySaltus: string;
    supportMessage: string;
  };
  meta: { title: string; desc: string; keywords: string };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroText: string;
    shopProducts: string;
    planEvent: string;
    requestQuote: string;
    categories: { title: string; desc: string; viewProducts: string; products: string; quote: string };
    featured: { title: string; desc: string; viewAll: string };
    services: { title: string; desc: string; emptyNote: string };
    why: { title: string; items: { title: string; desc: string }[] };
    how: { title: string; items: { title: string; desc: string }[] };
    trust: { title: string; desc: string; location: string };
    catalog: { title: string; desc: string };
    whatsapp: { title: string; desc: string };
    shopTitle: string;
    shopDesc: string;
  };
  quote: {
    meta: { title: string; desc: string; keywords: string };
    eyebrow: string;
    title: string;
    desc: string;
    sections: { contact: string; request: string; extra: string };
    fields: {
      name: string;
      company: string;
      email: string;
      phone: string;
      whatsapp: string;
      subject: string;
      subjectPlaceholder: string;
      product: string;
      noProduct: string;
      quantity: string;
      eventDate: string;
      location: string;
      requiredBy: string;
      customization: string;
      customizationPlaceholder: string;
      files: string;
      filesHint: string;
      notes: string;
      language: string;
      langEn: string;
      langAr: string;
      consent: string;
    };
    required: string;
    submit: string;
    submitting: string;
    uploading: string;
    errors: { required: string; email: string; consent: string; generic: string; file: string };
    successTitle: string;
    successText: string;
    requestNumber: string;
    backToMarketplace: string;
    sendWhatsapp: string;
    waIntro: string;
  };
  product: {
    details: string;
    moq: string;
    productionTime: string;
    deliveryTime: string;
    stock: string;
    customization: string;
    customizable: string;
    dimensions: string;
    weight: string;
    material: string;
    colors: string;
    sizes: string;
    stockStatus: { in_stock: string; made_to_order: string; limited: string; out_of_stock: string; coming_soon: string };
    whatsappInquiry: string;
    related: string;
    faqTitle: string;
    faq: { q: string; a: string }[];
    previewBanner: string;
    video: string;
    discountOff: string;
  };
  policies: {
    meta: { desc: string };
    title: string;
    placeholderTitle: string;
    placeholderText: string;
    contactLine: string;
    backHome: string;
    items: {
      privacy: string;
      terms: string;
      shipping: string;
      returns: string;
      cancellation: string;
      payment: string;
    };
  };
  checkout: {
    manualNotice: string;
    placeOrder: string;
    contactToComplete: string;
    confirmationNote: string;
  };
}

export const storeEn: StoreCopy = {
  labels: {
    buyNow: "Buy Now",
    requestQuote: "Request a Quote",
    requestRentalQuote: "Request Rental Quote",
    viewDetails: "View Details",
    addToCart: "Add to Cart",
    startingFrom: "Starting From",
    customOrder: "Custom Order",
    demoProduct: "Demo Product",
    comingSoon: "Coming Soon",
    contact: "Contact Saltus ONE",
    whatsapp: "Chat on WhatsApp",
    callUs: "Call Saltus ONE",
    emailUs: "Email Saltus ONE",
    downloadCatalog: "Download Company Catalog",
    handledBySaltus: "Your request will be handled by Saltus ONE.",
    supportMessage: "Saltus ONE will review your request and contact you with the next steps.",
  },
  meta: {
    title: "Saltus ONE Marketplace | Printing, Gifts, Events & Exhibition Solutions",
    desc: "Order branded products, printing, promotional gifts, flags, apparel, exhibition equipment and event services from Saltus ONE in Amman, Jordan — buy online or request a quote.",
    keywords:
      "Saltus ONE marketplace, printing Jordan, promotional gifts Amman, exhibition equipment, conference equipment, event services, flags and apparel, request a quote",
  },
  home: {
    eyebrow: "Saltus ONE Marketplace",
    heroTitle: "Everything You Need for Your Brand, Event, and Exhibition",
    heroText: "Order branded products, printing, exhibition equipment, and event services from one trusted partner.",
    shopProducts: "Shop Products",
    planEvent: "Plan Your Event",
    requestQuote: "Request a Quote",
    categories: {
      title: "Shop by Category",
      desc: "Five ways to get your brand, event, or exhibition ready.",
      viewProducts: "View Products",
      products: "{count} products",
      quote: "Request a Quote",
    },
    featured: { title: "Featured Products", desc: "A selection from the Saltus ONE marketplace.", viewAll: "View all products" },
    services: {
      title: "Featured Services",
      desc: "Event services handled end to end by Saltus ONE.",
      emptyNote: "Tell us what your event needs and Saltus ONE will prepare a detailed quotation.",
    },
    why: {
      title: "Why Saltus ONE",
      items: [
        { title: "One partner", desc: "Printing, gifts, equipment and event services handled by a single team." },
        { title: "Branded for you", desc: "Products and printing made around your brand, logo and event." },
        { title: "Built for events", desc: "Equipment and services for conferences, exhibitions and corporate events." },
        { title: "Arabic and English", desc: "The whole marketplace and your requests work in both languages." },
      ],
    },
    how: {
      title: "How It Works",
      items: [
        { title: "Choose", desc: "Browse products and services, or plan your whole event in one go." },
        { title: "Order or request", desc: "Add items to your cart, or send a quote request with your requirements." },
        { title: "We review", desc: "Saltus ONE reviews your request and contacts you with the next steps." },
        { title: "We deliver", desc: "Saltus ONE coordinates production and delivery with you." },
      ],
    },
    trust: {
      title: "Support You Can Reach",
      desc: "Talk to the Saltus ONE team directly about any product, quote or order.",
      location: "Amman, Jordan",
    },
    catalog: {
      title: "Company Catalog",
      desc: "See the full range of Saltus ONE products and services in our 2026 catalog.",
    },
    whatsapp: {
      title: "Not sure what you need?",
      desc: "Message the Saltus ONE team on WhatsApp and tell us about your brand, event or exhibition.",
    },
    shopTitle: "Shop Products",
    shopDesc: "Search the full marketplace or filter by category.",
  },
  quote: {
    meta: {
      title: "Request a Quote | Saltus ONE Marketplace",
      desc: "Send Saltus ONE your requirements for printing, gifts, exhibition equipment or event services and receive a detailed quotation.",
      keywords: "request a quote, printing quote Jordan, exhibition equipment quote, Saltus ONE",
    },
    eyebrow: "Quotation",
    title: "Request a Quote",
    desc: "Tell us what you need. Saltus ONE will review your requirements and prepare a detailed quotation.",
    sections: { contact: "Your details", request: "Your request", extra: "Anything else" },
    fields: {
      name: "Full name",
      company: "Company",
      email: "Email",
      phone: "Phone",
      whatsapp: "WhatsApp number",
      subject: "Product or service",
      subjectPlaceholder: "e.g. Roll-up banners, custom mugs, exhibition booth",
      product: "Marketplace product (optional)",
      noProduct: "— Not a specific product —",
      quantity: "Quantity",
      eventDate: "Event date",
      location: "Delivery location",
      requiredBy: "Required completion date",
      customization: "Customization details",
      customizationPlaceholder: "Logo, colors, sizes, text, print files…",
      files: "Attach files (optional)",
      filesHint: "Logos, artwork or references. Up to 5 files, 10 MB each.",
      notes: "Notes",
      language: "Preferred language",
      langEn: "English",
      langAr: "Arabic",
      consent: "I agree that Saltus ONE may contact me about this request.",
    },
    required: "Required",
    submit: "Send Request",
    submitting: "Sending…",
    uploading: "Uploading files…",
    errors: {
      required: "Please fill in the required fields.",
      email: "Please enter a valid email address.",
      consent: "Please accept the consent to continue.",
      generic: "We couldn't send your request. Please try again or contact Saltus ONE on WhatsApp.",
      file: "A file is too large or couldn't be uploaded.",
    },
    successTitle: "Request received",
    successText:
      "Thank you. Your request has been received by Saltus ONE. Our team will review your requirements and contact you with a detailed quotation.",
    requestNumber: "Request number",
    backToMarketplace: "Back to Marketplace",
    sendWhatsapp: "Chat on WhatsApp",
    waIntro: "Hello Saltus ONE, I just sent quote request {number}.",
  },
  product: {
    details: "Product Details",
    moq: "Minimum order quantity",
    productionTime: "Production time",
    deliveryTime: "Delivery time",
    stock: "Availability",
    customization: "Customization",
    customizable: "Available — tell us your requirements",
    dimensions: "Dimensions",
    weight: "Weight",
    material: "Material",
    colors: "Colors",
    sizes: "Sizes",
    stockStatus: {
      in_stock: "In stock",
      made_to_order: "Made to order",
      limited: "Limited availability",
      out_of_stock: "Out of stock",
      coming_soon: "Coming Soon",
    },
    whatsappInquiry: "Hello Saltus ONE, I'd like to ask about: {name}",
    related: "Related Products",
    faqTitle: "Frequently Asked Questions",
    faq: [
      {
        q: "How do I order this?",
        a: "Add it to your cart or send a quote request. Saltus ONE will review your request and contact you with the next steps.",
      },
      {
        q: "Can this be customized with my brand?",
        a: "Where customization is available it is shown in the product details. Tell us your logo, colors and sizes in your request.",
      },
      {
        q: "How is the final price confirmed?",
        a: "Saltus ONE confirms the final price and details with you in a quotation or order confirmation.",
      },
      {
        q: "What about delivery and setup?",
        a: "Delivery and setup arrangements are confirmed by Saltus ONE together with your quotation.",
      },
    ],
    previewBanner: "Admin preview — this product is not visible to customers yet.",
    video: "Watch video",
    discountOff: "{pct}% OFF",
  },
  policies: {
    meta: { desc: "Saltus ONE store policy — information to be published by Saltus ONE." },
    title: "Store Policies",
    placeholderTitle: "Placeholder page",
    placeholderText:
      "The official text of this policy has not been published yet. Saltus ONE will provide and approve the final wording before the store launches. Until then, please contact us with any question.",
    contactLine: "Contact Saltus ONE",
    backHome: "Back to Marketplace",
    items: {
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      shipping: "Shipping Policy",
      returns: "Returns Policy",
      cancellation: "Cancellation Policy",
      payment: "Payment Policy",
    },
  },
  checkout: {
    manualNotice:
      "Orders are confirmed manually by Saltus ONE. No online payment is taken on this site — Saltus ONE will contact you to confirm your order, delivery and payment.",
    placeOrder: "Request Order Confirmation",
    contactToComplete: "Contact Saltus ONE to Complete Order",
    confirmationNote: "Your request will be handled by Saltus ONE. We will contact you to confirm the order, delivery and payment.",
  },
};

export const storeAr: StoreCopy = {
  labels: {
    buyNow: "اشترِ الآن",
    requestQuote: "اطلب عرض سعر",
    requestRentalQuote: "اطلب عرض سعر للإيجار",
    viewDetails: "عرض التفاصيل",
    addToCart: "أضف إلى السلة",
    startingFrom: "يبدأ من",
    customOrder: "طلب مخصص",
    demoProduct: "منتج تجريبي",
    comingSoon: "قريبًا",
    contact: "تواصل مع Saltus ONE",
    whatsapp: "تواصل عبر واتساب",
    callUs: "اتصل بـ Saltus ONE",
    emailUs: "راسل Saltus ONE",
    downloadCatalog: "تحميل كتالوج الشركة",
    handledBySaltus: "سيتم التعامل مع طلبك من خلال Saltus ONE.",
    supportMessage: "سيقوم Saltus ONE بمراجعة طلبك والتواصل معك بالخطوات التالية.",
  },
  meta: {
    title: "متجر Saltus ONE | الطباعة والهدايا وتجهيز الفعاليات والمعارض",
    desc: "اطلب منتجاتك الدعائية وخدمات الطباعة والهدايا الدعائية والأعلام والملابس ومعدات المعارض وخدمات الفعاليات من Saltus ONE في عمّان، الأردن — اشترِ مباشرة أو اطلب عرض سعر.",
    keywords: "متجر Saltus ONE, طباعة الأردن, هدايا دعائية عمان, معدات معارض, معدات مؤتمرات, خدمات فعاليات, أعلام وملابس, طلب عرض سعر",
  },
  home: {
    eyebrow: "متجر Saltus ONE",
    heroTitle: "كل ما تحتاجه لعلامتك التجارية وفعاليتك ومعرضك في مكان واحد",
    heroText: "اطلب منتجاتك الدعائية، وخدمات الطباعة، ومعدات المعارض، وتجهيزات الفعاليات من شريك واحد موثوق.",
    shopProducts: "تصفح المنتجات",
    planEvent: "خطط لفعاليتك",
    requestQuote: "اطلب عرض سعر",
    categories: {
      title: "تسوّق حسب الفئة",
      desc: "خمس فئات لتجهيز علامتك التجارية وفعاليتك ومعرضك.",
      viewProducts: "عرض المنتجات",
      products: "{count} منتجات",
      quote: "اطلب عرض سعر",
    },
    featured: { title: "منتجات مميزة", desc: "مجموعة مختارة من متجر Saltus ONE.", viewAll: "عرض كل المنتجات" },
    services: {
      title: "خدمات مميزة",
      desc: "خدمات فعاليات يتولاها Saltus ONE من البداية إلى النهاية.",
      emptyNote: "أخبرنا بما تحتاجه فعاليتك وسيقوم Saltus ONE بإعداد عرض سعر تفصيلي.",
    },
    why: {
      title: "لماذا Saltus ONE",
      items: [
        { title: "شريك واحد", desc: "الطباعة والهدايا والمعدات وخدمات الفعاليات من فريق واحد." },
        { title: "بهويتك التجارية", desc: "منتجات وطباعة مصممة حول علامتك وشعارك وفعاليتك." },
        { title: "مصمّم للفعاليات", desc: "معدات وخدمات للمؤتمرات والمعارض والفعاليات المؤسسية." },
        { title: "بالعربية والإنجليزية", desc: "المتجر وطلباتك يعملان باللغتين." },
      ],
    },
    how: {
      title: "كيف يعمل",
      items: [
        { title: "اختر", desc: "تصفح المنتجات والخدمات، أو خطط لفعاليتك بالكامل دفعة واحدة." },
        { title: "اطلب", desc: "أضف المنتجات إلى السلة، أو أرسل طلب عرض سعر بمتطلباتك." },
        { title: "نراجع", desc: "يراجع Saltus ONE طلبك ويتواصل معك بالخطوات التالية." },
        { title: "نسلّم", desc: "ينسّق Saltus ONE معك الإنتاج والتسليم." },
      ],
    },
    trust: {
      title: "دعم يمكنك الوصول إليه",
      desc: "تحدث مباشرة مع فريق Saltus ONE بخصوص أي منتج أو عرض سعر أو طلب.",
      location: "عمّان، الأردن",
    },
    catalog: {
      title: "كتالوج الشركة",
      desc: "اطلع على مجموعة منتجات وخدمات Saltus ONE الكاملة في كتالوج 2026.",
    },
    whatsapp: {
      title: "لست متأكدًا مما تحتاجه؟",
      desc: "راسل فريق Saltus ONE على واتساب وأخبرنا عن علامتك التجارية أو فعاليتك أو معرضك.",
    },
    shopTitle: "تصفح المنتجات",
    shopDesc: "ابحث في المتجر بالكامل أو صفِّ حسب الفئة.",
  },
  quote: {
    meta: {
      title: "اطلب عرض سعر | متجر Saltus ONE",
      desc: "أرسل إلى Saltus ONE متطلباتك للطباعة أو الهدايا أو معدات المعارض أو خدمات الفعاليات واحصل على عرض سعر تفصيلي.",
      keywords: "طلب عرض سعر, عرض سعر طباعة الأردن, معدات معارض, Saltus ONE",
    },
    eyebrow: "عرض السعر",
    title: "اطلب عرض سعر",
    desc: "أخبرنا بما تحتاجه. سيراجع Saltus ONE متطلباتك ويعدّ لك عرض سعر تفصيليًا.",
    sections: { contact: "بياناتك", request: "طلبك", extra: "معلومات إضافية" },
    fields: {
      name: "الاسم الكامل",
      company: "الشركة",
      email: "البريد الإلكتروني",
      phone: "الهاتف",
      whatsapp: "رقم واتساب",
      subject: "المنتج أو الخدمة",
      subjectPlaceholder: "مثال: رول أب، أكواب مخصصة، جناح معرض",
      product: "منتج من المتجر (اختياري)",
      noProduct: "— ليس منتجًا محددًا —",
      quantity: "الكمية",
      eventDate: "تاريخ الفعالية",
      location: "موقع التسليم",
      requiredBy: "تاريخ الإنجاز المطلوب",
      customization: "تفاصيل التخصيص",
      customizationPlaceholder: "الشعار، الألوان، المقاسات، النصوص، ملفات الطباعة…",
      files: "إرفاق ملفات (اختياري)",
      filesHint: "شعارات أو تصاميم أو مراجع. حتى 5 ملفات، 10 ميغابايت لكل ملف.",
      notes: "ملاحظات",
      language: "اللغة المفضلة",
      langEn: "الإنجليزية",
      langAr: "العربية",
      consent: "أوافق على أن يتواصل معي Saltus ONE بخصوص هذا الطلب.",
    },
    required: "مطلوب",
    submit: "إرسال الطلب",
    submitting: "جارٍ الإرسال…",
    uploading: "جارٍ رفع الملفات…",
    errors: {
      required: "يرجى تعبئة الحقول المطلوبة.",
      email: "يرجى إدخال بريد إلكتروني صحيح.",
      consent: "يرجى الموافقة للمتابعة.",
      generic: "تعذّر إرسال طلبك. حاول مجددًا أو تواصل مع Saltus ONE عبر واتساب.",
      file: "حجم الملف كبير جدًا أو تعذّر رفعه.",
    },
    successTitle: "تم استلام الطلب",
    successText: "شكرًا لك. تم استلام طلبك من Saltus ONE. سيقوم فريقنا بمراجعة متطلباتك والتواصل معك بعرض سعر تفصيلي.",
    requestNumber: "رقم الطلب",
    backToMarketplace: "العودة إلى المتجر",
    sendWhatsapp: "تواصل عبر واتساب",
    waIntro: "مرحبًا Saltus ONE، أرسلت للتو طلب عرض السعر رقم {number}.",
  },
  product: {
    details: "تفاصيل المنتج",
    moq: "الحد الأدنى للطلب",
    productionTime: "مدة الإنتاج",
    deliveryTime: "مدة التسليم",
    stock: "التوفر",
    customization: "التخصيص",
    customizable: "متاح — أخبرنا بمتطلباتك",
    dimensions: "الأبعاد",
    weight: "الوزن",
    material: "الخامة",
    colors: "الألوان",
    sizes: "المقاسات",
    stockStatus: {
      in_stock: "متوفر",
      made_to_order: "يُصنع حسب الطلب",
      limited: "توفر محدود",
      out_of_stock: "غير متوفر",
      coming_soon: "قريبًا",
    },
    whatsappInquiry: "مرحبًا Saltus ONE، أود الاستفسار عن: {name}",
    related: "منتجات ذات صلة",
    faqTitle: "الأسئلة الشائعة",
    faq: [
      {
        q: "كيف أطلب هذا المنتج؟",
        a: "أضفه إلى السلة أو أرسل طلب عرض سعر. سيراجع Saltus ONE طلبك ويتواصل معك بالخطوات التالية.",
      },
      {
        q: "هل يمكن تخصيصه بعلامتي التجارية؟",
        a: "عند توفر التخصيص يظهر ذلك في تفاصيل المنتج. أخبرنا بالشعار والألوان والمقاسات في طلبك.",
      },
      {
        q: "كيف يتم تأكيد السعر النهائي؟",
        a: "يؤكد Saltus ONE السعر النهائي والتفاصيل معك في عرض سعر أو تأكيد طلب.",
      },
      {
        q: "ماذا عن التوصيل والتركيب؟",
        a: "يؤكد Saltus ONE ترتيبات التوصيل والتركيب معك مع عرض السعر.",
      },
    ],
    previewBanner: "معاينة للمشرف — هذا المنتج غير ظاهر للعملاء بعد.",
    video: "مشاهدة الفيديو",
    discountOff: "خصم {pct}%",
  },
  policies: {
    meta: { desc: "سياسة متجر Saltus ONE — معلومات ستنشرها Saltus ONE." },
    title: "سياسات المتجر",
    placeholderTitle: "صفحة مؤقتة",
    placeholderText:
      "لم يتم نشر النص الرسمي لهذه السياسة بعد. ستقدّم Saltus ONE الصياغة النهائية وتعتمدها قبل إطلاق المتجر. حتى ذلك الحين، يرجى التواصل معنا لأي استفسار.",
    contactLine: "تواصل مع Saltus ONE",
    backHome: "العودة إلى المتجر",
    items: {
      privacy: "سياسة الخصوصية",
      terms: "الشروط والأحكام",
      shipping: "سياسة الشحن",
      returns: "سياسة الإرجاع",
      cancellation: "سياسة الإلغاء",
      payment: "سياسة الدفع",
    },
  },
  checkout: {
    manualNotice:
      "يتم تأكيد الطلبات يدويًا من Saltus ONE. لا يتم أي دفع إلكتروني على هذا الموقع — سيتواصل معك Saltus ONE لتأكيد الطلب والتوصيل والدفع.",
    placeOrder: "اطلب تأكيد الطلب",
    contactToComplete: "تواصل مع Saltus ONE لإتمام الطلب",
    confirmationNote: "سيتم التعامل مع طلبك من خلال Saltus ONE. سنتواصل معك لتأكيد الطلب والتوصيل والدفع.",
  },
};
