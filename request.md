request:
```
curl --location 'https://apiv2.nobitex.ir/auth/login/' --header 'X-TOTP: 744668' --form 'username=ali.jalali.dev@gmail.com' --form 'password=********' --form 'remember=yes' --form 'captcha=api' --form 'useragent=TraderBot/integration'
```‍‍‍‍

response:
```
{"non_field_errors":["Missing Captcha"],"code":"MissingCaptcha"}
```