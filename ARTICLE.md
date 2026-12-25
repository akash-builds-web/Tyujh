# Builder Center article (draft, test karne ke baad publish karo)

**Title:** Saheli AI: a Hindi-first safety companion built on AWS

**Problem.** Girls in Tier-2 and Tier-3 cities face danger on the road and online, and most safety apps are English-first with one visible SOS button.

**What I built.** A web app that opens as a calculator, with SOS, live location, fake call, check-in timer, safe-place map and Hindi cyber help.

**AWS architecture.** Browser > Amplify Hosting. Browser > Lambda Function URL > Amazon Bedrock (Nova Lite) for the AI helper and message check, DynamoDB for shared map reports and encrypted live location, Bedrock vision for a photo check, and Amazon Polly for spoken answers.

**Privacy and limits.** AI text is sent to AWS only when she taps the button. Report locations are rounded to about 100 m and expire after about 30 days. The APAC inference profile may process requests outside India. Reports are not verified yet, and AI answers are guidance, not proof.

**Next.** Verified reports, secure login, Android app.
