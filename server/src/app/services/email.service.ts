import { resend } from "@clients/resend";

// ── Types ─────────────────────────────────────────────────────────────────────

interface EmailPayload {
  from: string;
  to: string;
  subject: string;
  body: string;
}

interface SendVerificationEmailParams {
  email: string;
  token: string;
}

interface SendOtpEmailParams {
  email: string;
  otp: string;
}

interface SendInviteEmailParams {
  email: string;
  token: string;
  companyName: string;
}

interface SendGuestMagicLinkEmailParams {
  email: string;
  name: string;
  token: string;
  jobId: string;
}

interface SendResultsEmailParams {
  email: string;
  name: string;
  sessionId: string;
  jobTitle: string;
  isGuest: boolean;
  resultsToken?: string;
}

interface SendSessionAbandonedEmailParams {
  email: string;
  name: string;
}

// ── Base Layout ───────────────────────────────────────────────────────────────

function baseLayout(content: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      ${content}
      <hr style="margin-top: 32px; border: none; border-top: 1px solid #E5E7EB;" />
      <p style="color: #9CA3AF; font-size: 12px;">
        © ${new Date().getFullYear()} Sparkle World Studio. All rights reserved.
      </p>
    </div>
  `;
}

// ── Reusable Pieces ───────────────────────────────────────────────────────────

const ctaButton = (url: string, label: string) => `
  <a href="${url}"
     style="display:inline-block; padding:12px 24px; background:#4F46E5;
            color:#fff; border-radius:6px; text-decoration:none;">
    ${label}
  </a>
`;

const disclaimer = (text: string) => `
  <p style="margin-top:16px; color:#6B7280; font-size:14px;">
    ${text}
  </p>
`;

// ── Email Templates ───────────────────────────────────────────────────────────

const templates = {
  verification: (url: string) =>
    baseLayout(`
      <h2>Verify your email</h2>
      <p>Click the button below to verify your email address. This link expires in 24 hours.</p>
      ${ctaButton(url, "Verify Email")}
      ${disclaimer("If you didn't create an account, you can safely ignore this email.")}
    `),

  otp: (otp: string) =>
    baseLayout(`
      <h2>Password change request</h2>
      <p>Use the OTP below to confirm your password change. It expires in 5 minutes.</p>
      <div style="font-size:32px; font-weight:bold; letter-spacing:8px;
                  padding:16px; background:#F3F4F6; border-radius:8px;
                  text-align:center;">
        ${otp}
      </div>
      ${disclaimer("If you did not request this, please ignore this email.")}
    `),

  invite: (url: string, companyName: string) =>
    baseLayout(`
      <h2>You've been invited to join ${companyName}</h2>
      <p>Click below to accept the invitation and create your account. This link expires in 48 hours.</p>
      ${ctaButton(url, "Accept Invite")}
      ${disclaimer("If you were not expecting this invite, you can safely ignore this email.")}
    `),

  magicLink: (url: string, name: string) =>
    baseLayout(`
      <h2>Hi ${name}, here's your interview link</h2>
      <p>Click below to verify your email and start your interview. This link expires in 24 hours.</p>
      ${ctaButton(url, "Start Interview")}
      ${disclaimer("If you didn't request this, you can safely ignore this email.")}
    `),

  results: (jobTitle: string, resultsUrl: string) =>
    baseLayout(`
      <h2>Your interview results are ready</h2>
      <p>Your interview for <strong>${jobTitle}</strong> has been evaluated. Click below to view your results and feedback.</p>
      ${ctaButton(resultsUrl, "View Results")}
      ${disclaimer("Results are available permanently on our platform.")}
    `),

  abandoned: (name: string) =>
    baseLayout(`
      <h2>Your interview session was interrupted</h2>
      <p>Hi ${name}, your interview session was interrupted due to a server issue on our end. You can start a new session at any time — this will not count against your cooldown period.</p>
      ${ctaButton(`${process.env.CLIENT_URL}/jobs`, "Browse Jobs")}
      ${disclaimer("We apologize for the inconvenience.")}
    `),
};

// ── Service ───────────────────────────────────────────────────────────────────

export class EmailService {
  private readonly domain =
    process.env.EMAIL_DOMAIN || "sparkleworldstudio.com";

  private getFrom(mailbox: string): string {
    return `${mailbox}@${this.domain}`;
  }

  private async send({ from, to, subject, body }: EmailPayload): Promise<void> {
    const { error } = await resend.emails.send({
      from,
      to,
      subject,
      html: body,
    });

    if (error) {
      throw new Error(
        `Failed to send email: ${error.message ?? "Unknown error"}`,
      );
    }
  }

  async sendVerificationEmail({ email, token }: SendVerificationEmailParams) {
    const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;

    await this.send({
      from: this.getFrom("verify"),
      to: email,
      subject: "Verify your email",
      body: templates.verification(url),
    });
  }

  async sendOtpEmail({ email, otp }: SendOtpEmailParams) {
    await this.send({
      from: this.getFrom("security"),
      to: email,
      subject: "Your password change OTP",
      body: templates.otp(otp),
    });
  }

  async sendInviteEmail({ email, token, companyName }: SendInviteEmailParams) {
    const url = `${process.env.CLIENT_URL}/invite/accept?token=${token}`;

    await this.send({
      from: this.getFrom("invites"),
      to: email,
      subject: `You've been invited to join ${companyName}`,
      body: templates.invite(url, companyName),
    });
  }

  async sendGuestMagicLinkEmail({
    email,
    name,
    token,
    jobId,
  }: SendGuestMagicLinkEmailParams) {
    const url = `${process.env.CLIENT_URL}/guest/verify/${token}?jobId=${jobId}`;

    await this.send({
      from: this.getFrom("interviews"),
      to: email,
      subject: "Your interview link",
      body: templates.magicLink(url, name),
    });
  }

  async sendResultsEmail({
    email,
    sessionId,
    jobTitle,
    isGuest,
    resultsToken,
  }: SendResultsEmailParams) {
    const resultsUrl = isGuest
      ? `${process.env.CLIENT_URL}/guest/results/${resultsToken}`
      : `${process.env.CLIENT_URL}/interviews/${sessionId}/results`;

    await this.send({
      from: this.getFrom("results"),
      to: email,
      subject: `Your interview results for ${jobTitle} are ready`,
      body: templates.results(jobTitle, resultsUrl),
    });
  }

  async sendSessionAbandonedEmail({
    email,
    name,
  }: SendSessionAbandonedEmailParams) {
    await this.send({
      from: this.getFrom("support"),
      to: email,
      subject: "Your interview session was interrupted",
      body: templates.abandoned(name),
    });
  }
}
