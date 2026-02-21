import crypto from "crypto";

const API_KEY = "qJ_1OEDwSr1QBpQdl_ptyy-lpHJ6yasq_H58BDsUNlo=";
const PRIVATE_KEY = "ARF2LdvM8TU7V04Xq_0CugY1WNc1Sz-TZE8UFKNKJN4=";

const method = "GET";
const path = "/users/profile";
const body = ""; // برای GET خالی است

// رشته‌ای که باید امضا شود
const message = method + path + body;

const signature = crypto
  .createHmac("sha256", PRIVATE_KEY)
  .update(message)
  .digest("base64");


console.log({ signature });

request:
```
curl --location 'https://apiv2.nobitex.ir/auth/login/' --header 'X-TOTP: 246189' --form 'username=ali.jalali.dev@gmail.com' --form 'password=********' --form 'remember=yes' --form 'captcha=api' --form 'useragent=TraderBot/integration'
```

response:
```
{"non_field_errors":["Missing Captcha"],"code":"MissingCaptcha"}
```

request:
curl --location 'https://apiv2.nobitex.ir/auth/login/' \
--header 'Content-Type: application/json' \
--header 'X-TOTP: 514297' \
--header 'User-Agent: TraderBot/integration' \
--data '{"username":"ali.jalali.dev@gmail.com","password":"tLLZznRhRk8Wf@Y","captcha":"api", "remember": "yes"}'

response:
{"status": "success", "key": "f961c1725ebfa4ff6e6f183fa215df308e2bfc95", "expiresIn": 2518615, "device": "mmx66iN6", "we_id": "d1fd084d-85ee-4757-82a8-fe3207bec877"}