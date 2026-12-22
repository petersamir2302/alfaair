import type { InfoPageData } from '@/lib/info-pages';
import { BUSINESS } from '@/lib/site';

// English versions of lib/info-pages.ts. Keep the facts identical in both files.

const CHOOSE: InfoPageData = {
  path: '/choose-ac-company',
  crumb: 'How to choose an AC company',
  title: 'Best AC Company in Cairo: 8 Things to Check First',
  h1: 'Best AC company in Cairo? 8 things to check before you pay',
  description: 'How to choose a good air conditioning company in Cairo: authorized distributor, agent warranty, published prices, installation and service. 8 questions to ask.',
  updated: '2026-12-22',
  intro: 'No single company is “the best” for everyone. To be open about it, we are an AC company and would naturally recommend ourselves. So here are the questions that separate a good company from any trader, with our own answer next to each, so you can compare us with others.',
  sections: [
    {
      h: '8 questions to ask any AC company',
      table: {
        head: ['Question', 'A reassuring answer', 'At Alfa Air'],
        rows: [
          ['Which brand are you authorized by?', 'They name the brand, not “all brands”', 'Authorized distributor for Carrier and Midea only'],
          ['Is the unit new? Whose warranty is it?', 'New, with the agent’s warranty rather than a “shop warranty”', 'New with the agent warranty; most models have 5 years on the unit'],
          ['What is the exact price?', 'A written price for each model', 'Every model’s price is on the website and kept up to date'],
          ['What does the price include?', 'The unit is priced separately from delivery and installation', 'The price is for the unit. Delivery and installation cost EGP 700 to 2,000 depending on capacity and location'],
          ['How much horsepower do I need?', 'They ask about area, floor and sun first', 'Use the calculator on the website, or send the area on WhatsApp'],
          ['Who installs it?', 'The same company is responsible for installation', 'We deliver and install in Greater Cairo'],
          ['Who do I call if it breaks down?', 'A fixed service number that answers', `A separate service number: ${BUSINESS.phone2Display}`],
          ['Where are you?', 'A real address and published hours', `${BUSINESS.streetEn}, Cairo. ${BUSINESS.hoursEn}`],
        ],
      },
      links: [
        { href: '/prices', label: 'All prices in one table' },
        { href: '/calculator', label: 'Size calculator' },
        { href: '/about', label: 'About Alfa Air' },
      ],
    },
    {
      h: 'Signs that you should think again',
      list: [
        'The price is far below the whole market with no clear reason.',
        'They offer a “shop warranty” and there is no agent warranty.',
        'They won’t write the model code on the invoice.',
        'They recommend a capacity without asking about the room size.',
        'There is no address to visit and no service number after the sale.',
      ],
    },
    {
      h: 'What to check on delivery',
      ordered: true,
      list: [
        'The boxes are sealed and the unit is new, with no dents.',
        'The model code on the indoor and outdoor units matches the invoice.',
        'Both units have the same capacity and type: cool only or cool/heat, fixed speed or inverter.',
        'You have the warranty certificate with the purchase date on it.',
        'Photograph the invoice, the warranty certificate and the label on the unit, and keep them on your phone.',
      ],
    },
    {
      h: 'When Alfa Air suits you, and when it doesn’t',
      p: [
        'We suit you if you want a new Carrier or Midea with the agent warranty, you are in Greater Cairo, and you want one company to sell, install and service it.',
        'If you want another brand, we don’t sell it. If you are outside Greater Cairo, call us first and we’ll tell you whether we can help.',
      ],
    },
  ],
  faq: [
    { q: 'What is the best air conditioning company in Cairo?', a: 'It depends on the brand you want and where you are. For Carrier or Midea, choose an authorized distributor that publishes its prices, installs and services. Alfa Air is an authorized distributor for both brands in Cairo, and all its prices are on alfaair.net.' },
    { q: 'How do I know a distributor is really authorized?', a: 'Ask exactly which brand authorized them, get the agent warranty in writing, and check the model code on the unit and the invoice. If you are still unsure, call the agent’s customer service and ask about the distributor by name.' },
    { q: 'Should I buy from an authorized distributor or a big retail chain?', a: 'Both can sell you an original unit. Compare the final price after delivery and installation, and who is responsible for installation and service after the sale. A specialist distributor can usually help you more with sizing and installation.' },
    { q: 'Is Alfa Air related to other companies with a similar name?', a: `No. Alfa Air is not affiliated with any other company with a similar name, in Egypt or abroad. Its only website is alfaair.net, its address is ${BUSINESS.streetEn}, Cairo, and its sales number is ${BUSINESS.phoneDisplay}.` },
  ],
  waText: 'Hello, I have a question about an air conditioner',
  phone: 'sales',
};

const INSTALL: InfoPageData = {
  path: '/ac-installation',
  crumb: 'AC installation',
  title: 'AC Installation in Cairo: Cost and the Right Steps',
  h1: 'AC installation in Cairo: cost, steps and what to check',
  description: 'AC installation with delivery in Cairo costs EGP 700 to 2,000 by capacity and location. The right steps, what to prepare, and what to check at the end.',
  updated: '2026-12-22',
  intro: 'Poor installation ruins the best air conditioner. Here is our price, what to prepare before the technician arrives, and the right installation steps, so you can follow the work even if someone else installs it.',
  sections: [
    {
      h: 'AC installation cost',
      p: [
        'Delivery and installation together cost EGP 700 to 2,000 in Greater Cairo, depending on the unit’s capacity and the location. We tell you the exact figure before you confirm the order.',
        'Concealed (ducted) units and pipework in a flat still being finished are quoted after a site visit, because every place is different.',
      ],
    },
    {
      h: 'What to prepare before the technician arrives',
      list: [
        'A place for the indoor unit: a strong wall with space above it for air, and no curtain or wardrobe in front.',
        'A place for the outdoor unit: open, with moving air, and safe for a technician to reach later.',
        'Electricity: a separate line and breaker for the AC, not shared with other appliances.',
        'Drainage: a route for the water hose with a natural slope that doesn’t bother the neighbours.',
        'If the flat is still being finished, run the pipes, drain and electricity before plastering and painting.',
      ],
    },
    {
      h: 'The right installation steps',
      ordered: true,
      list: [
        'Fix the indoor unit’s plate with a spirit level so water doesn’t come back into the room.',
        'Drill the wall opening with a slight outward slope so drain and rain water stay outside.',
        'Run fully insulated copper pipes without sharp bends.',
        'Mount the outdoor unit on a firm bracket with rubber pads to absorb vibration.',
        'Remove air and moisture from the pipes with a vacuum pump. Many manufacturers’ manuals ask for at least 15 minutes, after which the technician checks that the pressure holds and nothing leaks.',
        'Open the refrigerant valves, start the unit, and test cooling and drainage in front of you.',
      ],
    },
    {
      h: 'What to check before the technician leaves',
      list: [
        'The air is cold, and the outdoor unit runs without knocking or shaking.',
        'Water drains outside and nothing drips indoors.',
        'All pipes are insulated and the wall opening is sealed.',
        'The remote works, and you have tried heating if the unit is cool/heat.',
        'You have the invoice and warranty certificate with the model code on both.',
      ],
      links: [
        { href: '/calculator', label: 'How much horsepower do I need?' },
        { href: '/prices', label: 'Air conditioner prices' },
      ],
    },
  ],
  faq: [
    { q: 'How much does AC installation cost in Cairo?', a: 'At Alfa Air, delivery and installation together cost EGP 700 to 2,000 depending on the unit’s capacity and the location. We tell you the exact price before you confirm.' },
    { q: 'Is vacuuming necessary when installing an AC?', a: 'Yes. Air and moisture left in the pipes weaken the cooling and harm the compressor over time. Make sure the technician uses a vacuum pump instead of pushing the air out with refrigerant.' },
    { q: 'When should I run AC pipes in a new flat?', a: 'Before plastering and painting, once you have decided the place and capacity of each unit. The work covers the copper pipes, the drain and the electrical line.' },
    { q: 'Can the outdoor unit go in a light shaft?', a: 'Yes, if the shaft is open and air moves through it. In a closed space the hot air returns to the unit, so it cools less and uses more power.' },
    { q: 'Which areas do you install in?', a: 'All of Greater Cairo, including New Cairo, the New Administrative Capital, Nasr City, Heliopolis, Ain Shams, Maadi, Sheikh Zayed and 6th of October City.' },
  ],
  waText: 'Hello, I have a question about AC installation',
  phone: 'sales',
  service: { nameAr: 'تركيب التكييفات', nameEn: 'Air conditioner installation' },
};

const MAINTENANCE: InfoPageData = {
  path: '/ac-maintenance',
  crumb: 'AC maintenance',
  title: 'Carrier & Midea AC Maintenance and Repair in Cairo',
  h1: 'AC maintenance in Cairo: cleaning, checks and repairs',
  description: `AC maintenance in Greater Cairo: full cleaning, refrigerant and leak checks, and repairs, with the cost agreed first. Call ${BUSINESS.phone2Display}, daily 9 AM to midnight.`,
  updated: '2026-12-22',
  intro: `The Alfa Air team cleans, services and repairs air conditioners in Greater Cairo. We tell you the cost before we start any work. Service number: ${BUSINESS.phone2Display}. ${BUSINESS.hoursEn}.`,
  sections: [
    {
      h: 'What we do',
      list: [
        'Full cleaning of the indoor and outdoor units: filter, fins, fan and drain pan.',
        'Clearing the drain if the unit drips indoors.',
        'Checking the refrigerant. If it is low, we find and repair the leak before refilling.',
        'Checking the wiring, connections and the sound of the outdoor unit.',
        'Repairs, after you know the cost and agree to it.',
      ],
    },
    {
      h: 'What is the problem?',
      table: {
        head: ['What happens', 'Try this first', 'Call us if'],
        rows: [
          ['Cooling is weaker than before', 'Wash the filter and make sure nothing blocks the outdoor unit', 'It is still weak after washing the filter'],
          ['Water drips indoors', 'Turn it off to protect the wall', 'Right away; the drain is probably blocked'],
          ['Bad smell', 'Run fan mode for half an hour after turning cooling off', 'The smell comes back; it needs a full clean'],
          ['It won’t start at all', 'Check the breaker and the remote’s batteries', 'The breaker trips every time you turn it on'],
          ['Ice on the pipes', 'Turn it off and let the ice melt', 'It returns; there may be a refrigerant leak'],
        ],
      },
    },
    {
      h: 'Is your unit still under warranty?',
      p: ['Tell us before anyone opens it, and have the invoice and warranty certificate ready. Letting an outside technician open the unit can affect the warranty.'],
    },
    {
      h: 'When to service it',
      p: [
        'At least once a year for a home, and twice for shops and offices. March and April are the best time, before the summer rush.',
        'If your unit is cool/heat and you use it in winter, clean the filter now and have it checked before the coldest weeks.',
      ],
      links: [
        { href: '/ac/inverter', label: 'Old unit? Inverter prices' },
        { href: '/prices', label: 'All prices' },
      ],
    },
  ],
  faq: [
    { q: 'What is the Alfa Air service number?', a: `Service: ${BUSINESS.phone2Display}. ${BUSINESS.hoursEn}. Sales and WhatsApp: ${BUSINESS.phoneDisplay}.` },
    { q: 'How much does AC cleaning cost?', a: 'It depends on the unit’s type and capacity and where the outdoor unit is. Call the service number and we’ll tell you the cost before we start.' },
    { q: 'Does an AC need a refrigerant refill every year?', a: 'No. Refrigerant runs in a closed circuit. If it is low there is a leak, which has to be repaired before refilling.' },
    { q: 'Which areas do you service?', a: 'Greater Cairo. Send us your area, the unit’s type and the problem, and we’ll set an appointment.' },
  ],
  waText: 'Hello, I would like to book AC maintenance',
  phone: 'service',
  service: { nameAr: 'صيانة وغسيل وإصلاح التكييفات', nameEn: 'Air conditioner maintenance and repair' },
};

export const INFO_PAGES_EN: InfoPageData[] = [CHOOSE, INSTALL, MAINTENANCE];
