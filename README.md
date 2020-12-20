## User Registration
Service application that exposes a RESTful API for user sign up, login and fetch.
All endpoints only send and receive in JSON format and the web service persists the user data along with the token.

## Signup
- The endpoint receives an object with the user data.
- If the input data are valid, the endpoint stores the user data, then returns the user id and authentication token which were generated.
- If the email already exists, the endpoint returns an error with the message "Email already exists".

## Login
- The endpoint receives an object with the user email and password.
- If the email exists and the password is the same as the sign up, a new token is generated and returned along with user id.
- If the email doesn't exist or the password isn't the same as the sign up, an unauthorized error is returned with the message "Invalid user or password".

## Fetch
- The endpoint receives the user id and the generated authentication token in the user sign up or login.
- If the token is valid and the user id matches with the stored value, the user data are returned.
- If the token is not valid or diferent of the stored token, an error is returned with the message "Access not allowed".
- If the token was generated more than 30 minutes ago since user sign up or last login, an error is returned with the message "Invalid Session".
