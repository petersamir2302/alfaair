export interface FaqItem {
  q: string;
  a: string;
}

// Visible on the home page AND emitted as FAQPage structured data, so it must
// stay accurate: only Carrier and Midea are sold.
export const HOME_FAQ: FaqItem[] = [
  {
    q: 'هل ألفا إير موزع معتمد؟',
    a: 'أيوه، ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر، وكل الأجهزة أصلية بضمان الوكيل الرسمي.',
  },
  {
    q: 'ليه أسعاركم أقل من المتاجر الكبيرة؟',
    a: 'لأننا موزع بنشتري من الوكيل مباشرة ومصاريفنا أقل من سلاسل المحلات الكبيرة، وبنحدّث الأسعار باستمرار حسب السوق والخصومات.',
  },
  {
    q: 'السعر شامل التوصيل والتركيب؟',
    a: 'السعر المعروض للجهاز. التوصيل لوحده 500 جنيه في القاهرة الكبرى، وبياخد من يوم لـ 3 أيام. والتوصيل مع التركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك التكلفة بالظبط على الواتساب أو التليفون قبل ما تأكد الطلب.',
  },
  {
    q: 'بتوصلوا لفين؟',
    a: 'بنوصّل ونركّب في القاهرة الكبرى كلها: التجمع الخامس والسادس والقاهرة الجديدة، والعاصمة الإدارية الجديدة، ومدينة نصر، وعين شمس، ومصر الجديدة، ومدينتي، والشروق، والعبور، والمعادي، والجيزة، و6 أكتوبر، والشيخ زايد. لو منطقتك مش في القايمة كلمنا ونشوف.',
  },
  {
    q: 'مواعيدكم إيه؟',
    a: 'فاتحين كل يوم من 9 الصبح لحد 12 بالليل، والواتساب والتليفون شغالين في نفس المواعيد.',
  },
  {
    q: 'مكانكم فين؟',
    a: 'مكتبنا في 35 شارع صدقي، متفرع من شارع الزهراء، عين شمس الشرقية، القاهرة.',
  },
  {
    q: 'الضمان كام سنة؟',
    a: 'ضمان الوكيل الرسمي لكاريير وميديا، وأغلب الموديلات ضمانها 5 سنين على الجهاز.',
  },
  {
    q: 'أختار تكييف كام حصان؟',
    a: 'كقاعدة تقريبية: 1.5 حصان لأوضة لحد حوالي 16 متر، 2.25 حصان لحد حوالي 24 متر، و3 حصان لحد حوالي 32 متر. التعرّض للشمس وعدد الأفراد بيفرق، فابعتلنا مساحة المكان ونرشحلك المناسب.',
  },
  {
    q: 'أشتري تكييف كاريير أو ميديا منين في القاهرة؟',
    a: 'من موزع معتمد للماركة، أسعاره معلنة وبيركّب وبيعمل صيانة. ألفا إير موزع معتمد للاتنين في عين شمس الشرقية بالقاهرة، وأسعار كل الموديلات مكتوبة على alfaair.net، والمبيعات على 01288215167.',
  },
  {
    q: 'بتعملوا صيانة وتركيب ولا بيع بس؟',
    a: 'الاتنين. بنبيع ونوصّل ونركّب، وبنعمل غسيل وصيانة وإصلاح أعطال في القاهرة الكبرى. رقم الصيانة 01020246047.',
  },
  {
    q: 'أطلب إزاي؟',
    a: 'ممكن تضيف التكييف للسلة وتكمّل الطلب من الموقع، أو تدوس "اطلب واتساب" على أي منتج وهتوصلنا رسالة فيها اسم الموديل والسعر.',
  },
];

/** Same answers in English. Keep the facts identical to HOME_FAQ. */
export const HOME_FAQ_EN: FaqItem[] = [
  {
    q: 'Is Alfa Air an authorized distributor?',
    a: 'Yes. Alfa Air is an authorized Carrier and Midea distributor in Egypt, and every unit is original with the official agent warranty.',
  },
  {
    q: 'Why are your prices lower than the big stores?',
    a: 'We buy directly from the agent and our costs are lower than the big retail chains. We keep updating prices with the market and the current discounts.',
  },
  {
    q: 'Does the price include delivery and installation?',
    a: 'The price shown is for the unit. Delivery alone costs EGP 500 in Greater Cairo and takes 1 to 3 days. Delivery with installation costs EGP 700 to 2,000 depending on capacity and location, and we tell you the exact figure on WhatsApp or by phone before you confirm.',
  },
  {
    q: 'Where do you deliver?',
    a: 'We deliver and install across Greater Cairo: New Cairo (Fifth and Sixth Settlement), the New Administrative Capital, Nasr City, Ain Shams, Heliopolis, Madinaty, El Shorouk, El Obour, Maadi, Giza, 6th of October City and Sheikh Zayed. If your area is not listed, call us and we’ll check.',
  },
  {
    q: 'What are your working hours?',
    a: 'We are open every day from 9 AM to midnight, and WhatsApp and phone are answered during the same hours.',
  },
  {
    q: 'Where are you located?',
    a: 'Our office is at 35 Sedky St, off El Zahraa St, Ain Shams East, Cairo.',
  },
  {
    q: 'How long is the warranty?',
    a: 'Units carry the official Carrier or Midea agent warranty; most models have 5 years on the unit.',
  },
  {
    q: 'How much horsepower do I need?',
    a: 'As a rough guide: 1.5 HP for a room up to about 16 m², 2.25 HP up to about 24 m², and 3 HP up to about 32 m². Sun and the number of people make a difference, so send us the area and we’ll recommend a size.',
  },
  {
    q: 'Where can I buy a Carrier or Midea air conditioner in Cairo?',
    a: 'From an authorized distributor that publishes its prices, installs and services. Alfa Air is authorized for both brands in Ain Shams East, Cairo. Every price is on alfaair.net, and the sales number is 01288215167.',
  },
  {
    q: 'Do you install and service, or only sell?',
    a: 'Both. We sell, deliver and install, and we clean, service and repair units in Greater Cairo. The service number is 01020246047.',
  },
  {
    q: 'How do I order?',
    a: 'Add the unit to your cart and complete the order on the website, or press the WhatsApp button on any product and we’ll receive a message with the model and price.',
  },
];
