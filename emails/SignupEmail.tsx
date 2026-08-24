import {
  Body,
  Button,
  Container,
  Font,
  Head,
  Heading,
  Html,
  Link,
  // Img,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components';

type SignupEmailProps = {
  username: string;
  verificationKey: string;
  baseUrl?: string;
};

const SignupEmail = ({
  username,
  verificationKey,
  baseUrl = process.env.NEXT_PUBLIC_RESEND_BASE_URL
}: SignupEmailProps) => {
  const verifyUrl = encodeURI(`${baseUrl}/verify-email/${verificationKey}`);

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
      <Preview>Neon Drizzle - Verify Email</Preview>

      <Tailwind
        config={{
          theme: {
            extend: {
              colors: {
                primary: '#231123',
                secondary: '#88ab75',
                'secondary-light': '#a8c998'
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

            <Heading className="mx-0 my-8 p-0 text-center text-4xl font-normal text-secondary">
              Welcome to <strong>Neon Drizzle</strong>, {username}!
            </Heading>

            <Section className="max-w-[520px]">
              <Text className="text-start text-lg">Hello {username},</Text>
              <Text className="text-start text-lg leading-relaxed">
                Ready to rip?
              </Text>

              <Text className="text-lg">
                Please verify your email address by clicking the button below.
              </Text>

              <Text className="text-lg text-secondary-light italic">
                This link will expire in 24 hours.
              </Text>

              <Text className="text-start text-lg">Enjoy!</Text>
              {/* TODO: Update with actual company name and logo */}
              <Text className="text-lg italic">The Neon Drizzle Team</Text>
              <Section className="my-8 text-center">
                {/* TODO: update href for use in production */}
                <Button
                  className="rounded-xl bg-secondary px-5 py-2.5 text-center text-lg font-semibold text-white no-underline"
                  href={verifyUrl}
                >
                  VERIFY YOUR EMAIL ADDRESS
                </Button>
                <Text>
                  Copy this link into your browser&apos;s address bar if the
                  button above doesn&apos;t work.
                </Text>
                <Text>
                  <Link href={verifyUrl}>{verifyUrl}</Link>
                </Text>
              </Section>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default SignupEmail;
