"""Mock VyaparSetu dataset for the Step 3 demo prototype."""

SKUS = {
    "SKU-1001": {"name": "Aspirin 75mg Blister", "pack": "10 blisters/box", "price_inr": 950},
    "SKU-1002": {"name": "Paracetamol 500mg Strip", "pack": "10 strips/box", "price_inr": 600},
    "SKU-1003": {"name": "Cetirizine 10mg Box", "pack": "10 tablets/box", "price_inr": 1200},
    "SKU-1004": {"name": "Ibuprofen 400mg Strip", "pack": "10 strips/box", "price_inr": 1800},
    "SKU-1005": {"name": "ORS Powder Sachet", "pack": "1 sachet/box", "price_inr": 40},
}

BUYERS = {
    "B-01": {
        "name": "MediCare Distributors Pvt Ltd",
        "city": "Mumbai",
        "credit_limit_inr": 200000,
        "outstanding_inr": 110000,
        "overdue_inr": 60000,
        "overdue_ages_days": [67, 44],
        "status": "good",
        "payment_history": "pays within 7-10 days",
    },
    "B-02": {
        "name": "HealthKart Wholesale",
        "city": "Delhi",
        "credit_limit_inr": 100000,
        "outstanding_inr": 95000,
        "overdue_inr": 80000,
        "overdue_ages_days": [91],
        "status": "watch",
        "payment_history": "delayed payer",
    },
    "B-03": {
        "name": "Apollo MedSupply",
        "city": "Chennai",
        "credit_limit_inr": 300000,
        "outstanding_inr": 45000,
        "overdue_inr": 0,
        "overdue_ages_days": [],
        "status": "good",
        "payment_history": "good history",
    },
    "B-04": {
        "name": "Wellness Retail Chain",
        "city": "Pune",
        "credit_limit_inr": 500000,
        "outstanding_inr": 210000,
        "overdue_inr": 160000,
        "overdue_ages_days": [74, 38],
        "status": "risk",
        "payment_history": "mixed",
    },
}

ORDERS = {
    "PO-2026-4471": {
        "id": "PO-2026-4471",
        "buyer_id": "B-03",
        "items": [{"sku": "SKU-1003", "qty": 2, "price_inr": 1200}],
        "value_inr": 2400,
        "status": "pending_dispatch",
    },
    "PO-2026-4480": {
        "id": "PO-2026-4480",
        "buyer_id": "B-02",
        "items": [{"sku": "SKU-1004", "qty": 2, "price_inr": 1800}],
        "value_inr": 3600,
        "status": "pending_dispatch",
    },
}

INVOICES = {
    "INV-2026-0448": {
        "id": "INV-2026-0448",
        "buyer_id": "B-03",
        "amount_inr": 2500,
        "status": "open",
    },
}

HOLD_ID = "HOLD-2026-009"

SCENARIOS = [
    {
        "case": "A",
        "input_format": "whatsapp_text",
        "language": "english_hindi",
        "channel": "whatsapp",
        "raw_input": "Hey bhai, PO 4471 wali baat hai. Humne aapke stock se 2 box Cetirizine lena tha, bas itna hi. Bhej de.",
        "source": "whatsapp_b2c",
    },
    {
        "case": "B",
        "input_format": "voice_note",
        "language": "hinglish",
        "channel": "whatsapp",
        "raw_input": "Bhai, humhe lagta hai kuch dawai chahiye tha... 5 kaafi thi ya 3? Kuch nahi yaad nahi aa raha, thoda sa kuch chahiye tha na? Aapke paas kitna stock hai woh?",
        "source": "whatsapp_voice",
    },
    {
        "case": "C",
        "input_format": "whatsapp_text",
        "language": "english",
        "channel": "whatsapp",
        "raw_input": "Bhej do bhaiji, dispatch karo abhi. Stock hai na.",
        "source": "whatsapp_b2c",
    },
    {
        "case": "D",
        "input_format": "upi_note_photo",
        "language": "telugu_english",
        "channel": "whatsapp",
        "raw_input": "UPI note OCR: ₹2,500 paid today against Invoice INV-2026-0448. UPI - GPay",
        "source": "whatsapp_photo",
    },
    {
        "case": "E",
        "input_format": "upi_note_photo",
        "language": "telugu_english",
        "channel": "whatsapp",
        "raw_input": "UPI note OCR: ₹2,500 paid today against Invoice INV-2026-0448. UPI - GPay",
        "source": "whatsapp_photo",
        "force_failure": True,
    },
]
