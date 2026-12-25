# Saheli AI: AWS setup (region: Mumbai, ap-south-1)

1. **DynamoDB** > Create table: name `saheli-reports`, partition key `id` (String). Then turn on TTL with attribute `ttl`.
2. **Lambda** > Create function: `saheli-api`, latest Python. Paste `lambda_function.py`, Deploy. Set timeout to 30 sec.
3. **IAM**: function ke role me inline policy jodo:
`iam-policy.json` ka content paste karo.
4. **Function URL** banao: Auth type `NONE`, CORS on, Allow methods `POST`, Allow origin `*` (deploy ke baad apna Amplify URL daalo).
5. `app.js` me `const AWS_API='';` ke quotes me Function URL paste karo.
6. **Amplify** > Deploy without Git: `index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js` (purani site wali) ek zip me daal kar upload karo. Jo link mile wahi live URL hai.
7. Test: AI helper se sawaal, message check, aur map par ek report (doosre phone par dikhni chahiye).
8. **Billing** > Budgets me alert lagao. Function URL public hai, isliye judging ke baad band kar do.
