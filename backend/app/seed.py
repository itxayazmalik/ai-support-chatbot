"""Seed the knowledge base with sample FAQs (replace with your own content).

Run from the backend directory:
    python -m app.seed
"""

from .db import Base, SessionLocal, engine
from .models import KnowledgeItem

SAMPLE_FAQS = [
    {
        "category": "Orders",
        "question": "How can I track my order?",
        "answer": "You'll receive a tracking link by email as soon as your order ships, "
        "usually within 1-2 business days. Open the link to see real-time status. "
        "If the link isn't working after 24 hours, let us know and we'll check it for you.",
    },
    {
        "category": "Orders",
        "question": "Can I cancel or change my order?",
        "answer": "You can change or cancel an order any time before it ships. Orders placed "
        "before 2pm local time usually ship the same day, so please act fast — just reply "
        "here and we'll do our best to catch it.",
    },
    {
        "category": "Shipping",
        "question": "How much does shipping cost?",
        "answer": "Standard shipping is free on orders over $50. Below that, it's a flat $5. "
        "Express shipping (2-3 business days) is available for $12 at checkout.",
    },
    {
        "category": "Shipping",
        "question": "How long does delivery take?",
        "answer": "Standard delivery takes 3-7 business days depending on your location. "
        "Express delivery takes 2-3 business days. You'll get a tracking link by email "
        "the moment your order ships.",
    },
    {
        "category": "Returns",
        "question": "What is your return policy?",
        "answer": "You have 30 days from delivery to return any item in its original "
        "condition for a full refund. Start a return right here in the chat and we'll "
        "email you a prepaid label — the refund lands within 5 business days of us "
        "receiving the item.",
    },
    {
        "category": "Returns",
        "question": "How do I get a refund?",
        "answer": "Refunds go back to your original payment method within 5 business days "
        "after we receive your return. You'll get a confirmation email the moment it's "
        "processed. Gift-card and store-credit refunds are usually instant.",
    },
    {
        "category": "Support",
        "question": "How do I talk to a real person?",
        "answer": "Any time! Just tap the \"Talk to a human\" button and leave your email "
        "plus a short message — our team replies within a few hours on business days. "
        "You can also email support@example.com directly.",
    },
    {
        "category": "Support",
        "question": "What are your support hours?",
        "answer": "The assistant is here 24/7. Our human team is available Monday–Friday, "
        "9am–6pm, and replies to emails and handoffs within a few hours on business days.",
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(KnowledgeItem).count() > 0:
            print("Knowledge base already has entries. Skipping seed.")
            return
        for faq in SAMPLE_FAQS:
            db.add(KnowledgeItem(**faq))
        db.commit()
        print(f"Seeded {len(SAMPLE_FAQS)} sample FAQs into the knowledge base.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
