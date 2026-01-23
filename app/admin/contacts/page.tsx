import { promises as fs } from 'fs';
import path from 'path';

interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

export default async function ContactsPage() {
  let contacts: Contact[] = [];

  try {
    const filePath = path.join(process.cwd(), 'data', 'contacts.json');
    const fileContents = await fs.readFile(filePath, 'utf8');
    contacts = JSON.parse(fileContents);
  } catch (error) {
    // File doesn't exist or is empty
    contacts = [];
  }

  return (
    <div className="max-w-7xl mx-auto p-6 bg-job-background-bg">
      <h1 className="text-3xl font-bold mb-6">Contact Form Submissions</h1>

      {contacts.length === 0 ? (
        <p className="text-muted-foreground">No contact submissions yet.</p>
      ) : (
        <div className="space-y-6">
          {contacts.map((contact) => (
            <div key={contact.id} className="bg-card/80 border border-border rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Name</h3>
                  <p className="text-muted-foreground">{contact.name}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Email</h3>
                  <p className="text-muted-foreground">{contact.email}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Subject</h3>
                  <p className="text-muted-foreground">{contact.subject}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Submitted</h3>
                  <p className="text-muted-foreground">
                    {new Date(contact.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Message</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{contact.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
