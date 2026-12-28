// Illustrative rates in INR. The Practo consultation is shown separately.
const tooth = ['Per tooth','प्रति दात','प्रति दाँत']
const visit = ['Per visit','प्रति भेट','प्रति विज़िट']
const unit = ['Per unit','प्रति युनिट','प्रति यूनिट']
const arch = ['One arch','एक जबडा','एक जबड़ा']
const course = ['Full course','संपूर्ण उपचार','पूरा उपचार']
export const groups = [
  {
    name:['Check-ups & cleaning','तपासणी आणि स्वच्छता','जाँच और सफ़ाई'],
    rows:[
      [200,['Dental X-ray (IOPA)','दाताचा एक्स-रे (IOPA)','दाँत का एक्स-रे (IOPA)'],['Per image','प्रति प्रतिमा','प्रति चित्र']],
      [600,['Panoramic X-ray (OPG)','संपूर्ण जबड्याचा एक्स-रे (OPG)','पूरे जबड़े का एक्स-रे (OPG)'],['Per image','प्रति प्रतिमा','प्रति चित्र']],
      [1500,['Scaling and polishing','दातांची स्वच्छता आणि पॉलिश','दाँतों की सफ़ाई और पॉलिश'],visit],
      [900,['Fluoride application','फ्लोराइड उपचार','फ्लोराइड उपचार'],visit],
      [3000,['Deep cleaning','हिरड्यांची खोलवर स्वच्छता','मसूड़ों की गहरी सफ़ाई'],arch]
    ]
  },
  {
    name:['Fillings & root canals','दात भरणे आणि रूट कॅनल','फ़िलिंग और रूट कैनाल'],
    rows:[
      [500,['Temporary filling','तात्पुरते फिलिंग','अस्थायी फ़िलिंग'],tooth],
      [1500,['Tooth-coloured filling','दाताच्या रंगाचे फिलिंग','दाँत के रंग की फ़िलिंग'],tooth],
      [4000,['Front tooth root canal, without crown','पुढच्या दाताचे रूट कॅनल, कॅप वगळून','आगे के दाँत का रूट कैनाल, बिना कैप'],tooth],
      [5500,['Molar root canal, without crown','दाढेचे रूट कॅनल, कॅप वगळून','दाढ़ का रूट कैनाल, बिना कैप'],tooth],
      [6500,['Repeat root canal','पुन्हा रूट कॅनल','दोबारा रूट कैनाल'],tooth]
    ]
  },
  {
    name:['Implants & dentures','इम्प्लांट आणि कवळी','इम्प्लांट और बत्तीसी'],
    implant:true,
    rows:[
      [25000,['Implant post placement','इम्प्लांट पोस्ट बसवणे','इम्प्लांट पोस्ट लगाना'],unit],
      [5000,['Implant abutment','इम्प्लांट अबटमेंट','इम्प्लांट एबटमेंट'],unit],
      [12000,['Implant crown','इम्प्लांटवरील कॅप','इम्प्लांट पर कैप'],unit],
      [7500,['Removable partial denture','काढता येणारी अंशतः कवळी','निकालने योग्य आंशिक बत्तीसी'],arch],
      [15000,['Complete denture','पूर्ण कवळी','पूरी बत्तीसी'],arch]
    ]
  },
  {
    name:['Crowns & bridges','कॅप आणि ब्रिज','कैप और ब्रिज'],
    rows:[
      [3000,['Metal crown','धातूची कॅप','धातु की कैप'],unit],
      [5000,['Porcelain fused to metal crown','धातू आणि पोर्सेलिनची कॅप','धातु और पोर्सिलेन की कैप'],unit],
      [10000,['Zirconia crown','झिरकोनिया कॅप','ज़िरकोनिया कैप'],unit],
      [15000,['Three-unit ceramic bridge','तीन युनिटचा सिरॅमिक ब्रिज','तीन यूनिट का सिरेमिक ब्रिज'],['Per bridge','प्रति ब्रिज','प्रति ब्रिज']]
    ]
  },
  {
    name:['Extractions & oral surgery','दात काढणे आणि शस्त्रक्रिया','दाँत निकालना और सर्जरी'],
    rows:[
      [1200,['Simple extraction','साधा दात काढणे','सामान्य दाँत निकालना'],tooth],
      [3000,['Surgical extraction','शस्त्रक्रियेने दात काढणे','सर्जरी से दाँत निकालना'],tooth],
      [6000,['Impacted wisdom tooth removal','अडकलेली अक्कलदाढ काढणे','फँसी हुई अक्ल दाढ़ निकालना'],tooth]
    ]
  },
  {
    name:['Whitening & veneers','दात पांढरे करणे आणि व्हिनिअर्स','दाँतों की सफ़ेदी और विनीयर'],
    rows:[
      [8000,['In-clinic whitening','क्लिनिकमध्ये दात पांढरे करणे','क्लिनिक में दाँत सफ़ेद करना'],visit],
      [3500,['Composite bonding','कॉम्पोझिट बाँडिंग','कम्पोज़िट बॉन्डिंग'],tooth],
      [12000,['Porcelain veneer','पोर्सेलिन व्हिनिअर','पोर्सिलेन विनीयर'],tooth]
    ]
  },
  {
    name:['Braces & aligners','ब्रेसेस आणि अलाइनर्स','ब्रेसेस और अलाइनर'],
    rows:[
      [35000,['Metal braces','धातूचे ब्रेसेस','धातु के ब्रेसेस'],course],
      [50000,['Ceramic braces','सिरॅमिक ब्रेसेस','सिरेमिक ब्रेसेस'],course],
      [110000,['Clear aligners','पारदर्शक अलाइनर्स','पारदर्शी अलाइनर'],course],
      [3000,['Retainer','रिटेनर','रिटेनर'],arch]
    ]
  }
]

const copy = {
  en:['Treatments & fees','Consultation','Indicative fee on Practo','Sample fees','Treatment prices are examples. Contact the clinic for availability and a personal estimate.','Procedure','Unit','Sample fee'],
  mr:['उपचार व शुल्क','दंत तपासणी','प्रॅक्टोवरील अंदाजे शुल्क','नमुना शुल्क','खालील सेवा आणि दर केवळ उदाहरणे आहेत. उपलब्धता आणि खर्चाचा तपशील क्लिनिककडून घ्या.','उपचार','एकक','नमुना शुल्क'],
  hi:['उपचार और शुल्क','दंत परामर्श','प्रैक्टो पर अनुमानित शुल्क','नमूना शुल्क','नीचे दी गई सेवाएँ और कीमतें केवल उदाहरण हैं। उपलब्धता और खर्च का विवरण क्लिनिक से लें।','उपचार','इकाई','नमूना शुल्क']
}

export function schedule(lang) {
  const i=['en','mr','hi'].indexOf(lang)
  const [,,,label,,item,measure,price]=copy[lang]
  const money=new Intl.NumberFormat(lang+'-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
  return groups.map(group=>`
      <details ${group.implant?'id="implant-group"':''}>
        <summary>${group.name[i]}</summary>
        <table aria-label="${group.name[i]} · ${label}">
          <thead><tr><th scope="col">${item}</th><th scope="col">${measure}</th><th scope="col">${price}</th></tr></thead>
          <tbody>${group.rows.map(([rate,name,unit])=>`
            <tr><td>${name[i]}</td><td>${unit[i]}</td><td>${money.format(rate)}</td></tr>`).join('')}
          </tbody>
        </table>
      </details>`).join('')
}

export function setupFees(){
  const title=document.querySelector('#fee-heading')
  const fees=document.querySelector('#fees')
  const consult=document.querySelector('#consult')
  const notice=document.querySelector('#notice')
  const languages=document.querySelectorAll('.languages button')
  function show(lang){
    const opened=[...fees.querySelectorAll('details')].map(group=>group.open)
    title.lang=fees.lang=notice.lang=consult.lang=lang
    title.textContent=copy[lang][0]
    const i=['en','mr','hi'].indexOf(lang)
    consult.innerHTML=`<h3>${copy[lang][1]} <span>₹${(300).toLocaleString(lang+'-IN')} ${visit[i].toLowerCase()}</span></h3><p>${copy[lang][2]}</p>`
    notice.textContent=copy[lang][4]
    fees.innerHTML=schedule(lang)
    fees.querySelectorAll('details').forEach((group,i)=>group.open=opened[i] ?? false)
    for(const button of languages) button.setAttribute('aria-pressed',button.lang===lang)
  }
  for (const button of languages) button.onclick=()=>show(button.lang)
  show('en')
  document.querySelector('#implant-fees').onclick=()=>{
    for(const group of fees.querySelectorAll('details')) group.open=group.id==='implant-group'
  }
}
