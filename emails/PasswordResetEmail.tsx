import {
  Body,
  Button,
  Container,
  Font,
  Head,
  Heading,
  Html,
  // Img,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components';

export type PasswordResetEmailProps = {
  verificationKey: string;
  baseUrl?: string;
};

const PasswordResetEmail = ({
  verificationKey,
  baseUrl = process.env.NEXT_PUBLIC_RESEND_BASE_URL
}: PasswordResetEmailProps) => {
  const verifyUrl = encodeURI(
    `${baseUrl}/reset-pw/${verificationKey}?verifyType=pw_reset`
  );

  return (
    <Html>
      <Head>
        <Font
          fontFamily="Rubik"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: 'https://fonts.gstatic.com/s/rubik/v28/iJWZBXyIfDnIV5PNhY1KTN7Z-Yh-B4i1UFs.woff2',
            format: 'woff2'
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>StyleMonitor - Password Reset</Preview>

      <Tailwind
        config={{
          theme: {
            extend: {
              colors: {
                primary: '#231123',
                secondary: '#88ab75'
              },
              fontFamily: {
                sans: ['Rubik', 'sans-serif']
              }
            }
          }
        }}
      >
        <Body className="m-auto bg-primary font-sans text-white">
          <Container className="mx-auto mb-10 flex flex-col items-center p-5">
            {/* TODO: host our images somewhere so we can use them in emails */}
            {/* <Section>
              <Img
                src="/images/SMlogo.png"
                width="60"
                height="60"
                alt="StyleMonitor Logo"
                className="mx-auto my-0"
              />
            </Section> */}

            <Heading className="mx-0 my-8 p-0 text-center text-4xl font-bold text-secondary">
              Forgot your password?
              <br />
              It happens to the best of us.
            </Heading>

            <Section className="max-w-[520px]">
              <Text className="text-lg">
                To reset your password, please click the button below. The link
                will expire in 24 hours.
              </Text>

              <Section className="my-8 text-center">
                {/* TODO: update href for use in production */}
                <Button
                  className="rounded-xl bg-secondary px-5 py-2.5 text-center text-lg font-semibold text-white uppercase no-underline"
                  href={verifyUrl}
                >
                  Reset password
                </Button>
              </Section>

              <Text className="text-start text-lg">
                Please feel free to reach out to{' '}
                <strong>TODO: get company email set up</strong> with any
                questions, or should you require further assistance.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default PasswordResetEmail;
