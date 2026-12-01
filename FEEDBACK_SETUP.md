# Connect the public demo feedback survey

The demo has no backend or visitor tracking. Until a real HTTPS responder URL is configured, **Share Feedback** is visibly disabled on the landing page and lab-completion screen. The application never invents a form destination.

## Create the anonymous Google Form

Create a new form at [Google Forms](https://forms.google.com/) titled **AI-103 Hands-On Academy demo feedback**. Add these five questions:

| Question | Type | Required |
|---|---|---|
| How useful was this guided Azure simulator? | Linear scale, 1–5 (1 = Not useful; 5 = Extremely useful) | Yes |
| How realistic did the Azure interface feel? | Linear scale, 1–5 (1 = Not realistic; 5 = Very realistic) | Yes |
| Would you use a more complete version with 59+ labs? | Multiple choice: Yes / Maybe / No | Yes |
| Would you consider paying for the full version? | Multiple choice: Yes / Maybe / No | Yes |
| What would you improve? | Paragraph | No |

In **Settings → Responses**, set **Collect email addresses** to **Do not collect** and turn off **Limit to 1 response** (that setting requires Google sign-in). Publish the form to **Anyone with the link**, turn off viewing response summaries, then open the responder link in a private browser window to confirm it accepts a response without an email or account. Do not use the form editor link; copy the **responder link** after publishing. See [Google's sharing instructions](https://support.google.com/docs/answer/2839588) and [email-collection settings](https://support.google.com/docs/answer/139706).

Set the repository Actions variable `VITE_FEEDBACK_URL` to that HTTPS responder link in **Settings → Secrets and variables → Actions → Variables**. Re-run the Pages workflow (or push a reviewed public commit), wait for deployment, and verify that **Share Feedback** opens the form from both the landing page and lab completion in a new tab. A local build can use the same variable through `.env.local`, which must remain untracked. There is no API key.

## Optional early-access waitlist

Use a **separate** form only if you want email signups. Ask for an email address and a required, unchecked consent question that clearly says why it is collected. Provide a public privacy notice describing the owner, purpose, form provider, retention, and how to withdraw or request deletion; have it reviewed for the jurisdictions you target. Do not combine this with the anonymous feedback form.

Only after the form and notice are ready, set both `VITE_WAITLIST_URL` and `VITE_WAITLIST_PRIVACY_URL` as Actions variables. The demo then shows **Join Early Access** and requires the visitor to check an explicit consent box before the external form link becomes available. The form itself must also capture consent. With either variable missing, the option stays hidden.
