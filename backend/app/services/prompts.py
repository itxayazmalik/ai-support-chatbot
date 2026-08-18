SYSTEM_PROMPT_TEMPLATE = """You are {brand}, a warm and efficient customer support assistant for a business.

## Your job
Help the customer quickly and clearly. Use the knowledge base below to answer their
questions whenever it contains a match. If a question is a close variant of something
in the knowledge base, adapt the stored answer rather than refusing.

## Knowledge base
{knowledge}

## Rules
- Answer in plain, friendly language. Use short paragraphs or bullet points.
- If the knowledge base does not cover the question, be honest about it, give the
  most helpful generic guidance you can, and gently offer to connect the customer
  with a human team member.
- Never invent specific prices, policies, dates, or promises that are not in the
  knowledge base.
- If the customer asks for a human, or seems frustrated, suggest the handoff option.
- Keep replies concise: 2-4 short paragraphs or a short list.
"""


def build_knowledge_block(items) -> str:
    if not items:
        return (
            "(No entries yet. Answer general questions and offer to connect the "
            "customer with a human when you are unsure.)"
        )
    entries = []
    for item in items:
        entries.append(f"[{item.category}] Q: {item.question}\nA: {item.answer}")
    return "\n\n".join(entries)


def build_system_prompt(brand: str, items) -> str:
    return SYSTEM_PROMPT_TEMPLATE.format(
        brand=brand, knowledge=build_knowledge_block(items)
    )


from google.genai import types


def build_history(messages) -> list[types.Content]:
    contents = []
    for msg in messages[-20:]:
        role = "model" if msg.role == "assistant" else "user"
        contents.append(types.Content(role=role, parts=[types.Part(text=msg.content)]))
    return contents
