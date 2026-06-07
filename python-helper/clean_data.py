import json
import sys

def clean_contacts(input_file):
    with open(input_file, "r", encoding="utf-8") as file:
        data = json.load(file)

    seen_emails = set()
    cleaned = []

    for contact in data:
        email = contact.get("email")

        if not email:
            continue

        if email in seen_emails:
            continue

        seen_emails.add(email)
        cleaned.append(contact)

    print(json.dumps(cleaned, indent=2))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python clean_data.py contacts.json")
    else:
        clean_contacts(sys.argv[1])