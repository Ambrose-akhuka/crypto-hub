function updateNehemiahStatus() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    // Get current Nairobi Time (GMT+3)
    const nairobiTime = new Date().toLocaleString("en-US", {timeZone: "Africa/Nairobi"});
    const currentHour = new Date(nairobiTime).getHours();

    // ONLINE: 8 AM (08) to 11 PM (23)
    const isOnline = currentHour >= 8 && currentHour < 23;

    if (isOnline) {
        statusDot.className = 'dot online-dot';
        statusText.innerText = "ONLINE NOW";
        statusText.style.color = "#02c076";
    } else {
        statusDot.className = 'dot offline-dot';
        statusText.innerText = "OFFLINE TILL 8:00 A.M EAT";
        statusText.style.color = "#848e9c";
    }
}

// Initial check and auto-refresh every 60 seconds
updateNehemiahStatus();
setInterval(updateNehemiahStatus, 60000);


///currency//
function updateCurrency() {
    const selector = document.getElementById('currencySelector');
    const currency = selector.value; // This will be "USD", "KES", "XAF", etc.
    const amounts = document.querySelectorAll('.amount');
    const symbols = document.querySelectorAll('.symbol');

    // Updated 2026 approximate rates
    const rates = {
        "USD": 1,
        "KES": 130,   
        "NGN": 1550,  
        "UGX": 3850,  
        "XAF": 605,   // Corrected for Cameroon/Central Africa
        "ZAR": 19     
    };

    const currencySymbols = {
        "USD": "$",
        "KES": "KSh ",
        "NGN": "₦",
        "UGX": "USh ",
        "XAF": "FCFA ", // Professional symbol for Cameroon
        "ZAR": "R "
    };

    amounts.forEach((element, index) => {
        const usdValue = parseFloat(element.getAttribute('data-usd'));
        
        // Safety check: Use USD (1) if the rate isn't found
        const rate = rates[currency] || 1;
        const symbol = currencySymbols[currency] || "$";

        const convertedValue = usdValue * rate;
        
        // toLocaleString() adds the commas automatically (e.g., 211,750)
        element.innerText = convertedValue.toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
        
        if (symbols[index]) {
            symbols[index].innerText = symbol;
        }
    });
}

//end of currency//

//payment//
// 1. Copy Wallet Address
function copyWallet(id) {
    const copyText = document.getElementById(id);
    copyText.select();
    navigator.clipboard.writeText(copyText.value);
    
    // Simple visual feedback
    const btn = copyText.nextElementSibling;
    btn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 2000);
}

// 2. Redirect to Local Rep WhatsApp
function contactRepForPay() {
    const repNumber = document.getElementById('payRepSelector').value;
    const message = encodeURIComponent("Hello, I want to join Pan-African Bootcamp. Please guide me on how to pay via local mobile money/bank transfer.");
    window.open(`https://wa.me/${repNumber}?text=${message}`, '_blank');
}

//live market//
async function fetchLiveMarketData() {
    const coinIds = 'bitcoin,ethereum,binancecoin,solana,usd-coin,tether,ripple,dogecoin,tron,litecoin,kucoin-shares';
    try {
        const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coinIds}&order=market_cap_desc&sparkline=false`);
        const data = await response.json();
        
        const rowsContainer = document.getElementById('coin-rows');
        rowsContainer.innerHTML = '';

        data.forEach(coin => {
            const change = coin.price_change_percentage_24h.toFixed(2);
            const isPositive = change >= 0;

            rowsContainer.innerHTML += `
                <tr>
                    <td>
                        <div class="coin-info">
                            <img src="${coin.image}" alt="${coin.name}">
                            <span>${coin.name} <small style="color:#848e9c">${coin.symbol.toUpperCase()}</small></span>
                        </div>
                    </td>
                    <td>$${coin.current_price.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                    <td class="${isPositive ? 'price-up' : 'price-down'}">
                        ${isPositive ? '▲' : '▼'} ${Math.abs(change)}%
                    </td>
                    <td>$${(coin.market_cap / 1000000000).toFixed(2)}B</td>
                    <td><a href="#enroll" class="btn-trade-mini">Analyze</a></td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Market Data Error:", error);
    }
}

// Update every 30 seconds
fetchLiveMarketData();
setInterval(fetchLiveMarketData, 30000);

//zoom meetings//
function updateZoomCountdown() {
    const now = new Date();
    const nairobiTime = new Date(now.toLocaleString("en-US", {timeZone: "Africa/Nairobi"}));
    
    // Day 1=Mon, 3=Wed, 5=Fri
    const targetDays = [1, 3, 5]; 
    const targetHour = 21; // 9 PM
    
    let nextSession = null;

    for (let i = 0; i < 7; i++) {
        let d = new Date(nairobiTime);
        d.setDate(nairobiTime.getDate() + i);
        d.setHours(targetHour, 0, 0, 0);

        if (targetDays.includes(d.getDay()) && d > nairobiTime) {
            nextSession = d;
            break;
        }
    }

    const diff = nextSession - nairobiTime;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('zoom-countdown').innerHTML = 
        `${hours}h : ${mins}m : ${secs}s`;
}

setInterval(updateZoomCountdown, 1000);

//Payment2//
function contactRepForPay() {
    const repSelect = document.getElementById('payRepSelector');
    const phoneNumber = repSelect.value;
    const country = repSelect.options[repSelect.selectedIndex].text;

    // Security Check: Ensure they selected a region
    if (!phoneNumber) {
        alert("Please select a region from the list first!");
        return;
    }

    // Pre-filled message to make it easier for the student
    const message = encodeURIComponent("Hello, I am interested in joining Pan-African crypto Hub and would like to complete my payment for the Bootcamp. My region is: " + country);
    
    // Construct the WhatsApp URL
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    
    // Open in a new tab
    window.open(whatsappUrl, '_blank');
}



function updateHubPrices() {
    const selector = document.getElementById('currencySelector');
    const currency = selector.value;
    const amounts = document.querySelectorAll('.amount');
    const symbols = document.querySelectorAll('.symbol');

    // 2026 Exchange Rates (Approximate)
    const hubRates = {
        "USD": 1,
        "KES": 130,   // 3,000 / 23 approx
        "NGN": 1550,  
        "ZMW": 27.5,  
        "XAF": 605,    
        "GHS": 15.5,  
        "ZAR": 19.2   
    };

    const hubSymbols = {
        "USD": "$",
        "KES": "KSh ",
        "NGN": "₦",
        "ZMW": "ZK ",
        "XAF": "FCFA ",
        "GHS": "GH₵ ",
        "ZAR": "R "
    };

    amounts.forEach((element, index) => {
        const usdBase = parseFloat(element.getAttribute('data-usd'));
        const rate = hubRates[currency] || 1;
        const symbol = hubSymbols[currency] || "$";
        
        // Calculate and format with commas
        let localPrice = usdBase * rate;
        
        // Rounding for clean marketing prices (e.g., 2999 -> 3000)
        if(currency === "KES") localPrice = Math.round(localPrice / 100) * 100;

        element.innerText = localPrice.toLocaleString();
        if (symbols[index]) {
            symbols[index].innerText = symbol;
        }
    });
}



const countryData = {
    kenya: { method: "M-Pesa / Airtel Money", rep: "Nehemiah (HQ)", phone: "254795221121" },
    nigeria: { method: "Bank Transfer (Naira)", rep: "Erota Victoria", phone: "2348101539409" },
    cameroon: { method: "Orange/MTN Mobile Money", rep: "KOUOTOU MOHAMED", phone: "237680153446" },
    ghana: { method: "MTN MoMo / Vodafone", rep: "Erota victoria", phone: "2348101539409" },
    zambia: { method: "Airtel / Zamtel", rep: "Nobert Shava", phone: "KBZGP6VVH7ZKP1" },
    zimbabwe: { method: "EcoCash / Innbucks", rep: "Nobert Shava", phone: "KBZGP6VVH7ZKP1" },
    tanzania: { method: "Vodacom M-Pesa / Tigo", rep: "Elias", phone: "+255 695 339 796" }
};

function updatePaymentDetails() {
    const country = document.getElementById('countryRouter').value;
    const data = countryData[country];
    
    document.getElementById('payMethod').innerText = data.method;
    document.getElementById('repName').innerText = data.rep;
}

function redirectToRep() {
    const country = document.getElementById('countryRouter').value;
    const data = countryData[country];
    const plan = document.getElementById('planType')?.value || "Mentorship";
    
    const message = encodeURIComponent(`Hi ${data.rep}, I'm from ${country.toUpperCase()}. I want to pay for the ${plan} plan at Pan-African crypto Hub. Please send payment details.`);
    
    window.open(`https://wa.me/${data.phone}?text=${message}`, '_blank');
}

// Initialize on load
window.addEventListener('load', updatePaymentDetails);

// Verified Country Data (Anti-Scam Protection)
const hubData = {
    "USD": { rate: 1, sym: "$", rep: "254795221121", method: "Binance Pay / USDT" },
    "KES": { rate: 130, sym: "KSh ", rep: "254795221121", method: "M-PESA Till/Mobile" },
    "TZS": { rate: 2750, sym: "TSh ", rep: "255XXXXXXXXX", method: "Vodacom/Tigo Pesa" },
    "NGN": { rate: 1550, sym: "₦", rep: "2348101539409", method: "Local Bank Transfer" },
    "XAF": { rate: 605, sym: "FCFA ", rep: "237680153446", method: "MTN/Orange Money" },
    "ZMW": { rate: 27.5, sym: "ZK ", rep: "KBZGP6VVH7ZKP1", method: "Airtel/MTN Zambia" },
    "GHS": { rate: 15.5, sym: "GH₵ ", rep: "2348101539409", method: "MTN MoMo" },
    "ZAR": { rate: 19.2, sym: "R ", rep: "KBZGP6VVH7ZKP1", method: "EcoCash/Innbucks" }
};

let selectedPlan = "Basic";

function updateHubPrices() {
    const countryCode = document.getElementById('currencySelector').value;
    const config = hubData[countryCode];
    
    // Update all prices on the page
    document.querySelectorAll('.amount').forEach((el, i) => {
        const usdBase = parseFloat(el.getAttribute('data-usd'));
        const localPrice = Math.round(usdBase * config.rate);
        el.innerText = localPrice.toLocaleString();
        document.querySelectorAll('.symbol')[i].innerText = config.sym;
    });

    // Update the "Payment Instruction" text to match the country
    const instruction = document.getElementById('paymentInstruction');
    if(instruction) {
        instruction.innerText = `You are paying via ${config.method}. Contact our verified ${countryCode} representative below.`;
    }
}

function setPlan(plan) {
    selectedPlan = plan;
    // Smooth scroll to payment section
    document.getElementById('payment-hub').scrollIntoView({ behavior: 'smooth' });
}

function redirectToWhatsApp() {
    const countryCode = document.getElementById('currencySelector').value;
    const config = hubData[countryCode];
    const message = encodeURIComponent(`Hello! I want Pan-African crypto Hub.\nLevel: ${selectedPlan}\nCountry: ${countryCode}\nMethod: ${config.method}.\nPlease send payment details.`);
    
    window.open(`https://wa.me/${config.rep}?text=${message}`, '_blank');
}

window.onload = updateHubPrices;

function toggleMenu() {
    const nav = document.getElementById('navLinks');
    nav.classList.toggle('active');
}

// Close menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('active');
    });
});