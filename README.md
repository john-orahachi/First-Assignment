# Product Management App

A small full-stack product management project with an Express API and an Expo/React Native client. Users can add products, view the product list, update product details or photos, and delete products. The client is designed to run on a phone or in an Expo-supported environment and communicates with the backend over HTTP.

## Project structure

```text
firstAssignment/
├── BackEnd/
│   ├── products.js          # Express server and product API routes
│   └── package.json         # Backend dependencies and scripts
├── frontEnd/
│   └── displayProducts/
│       ├── src/
│       │   └── app/
│       │       ├── _layout.jsx       # Expo Router stack layout
│       │       ├── index.jsx         # Add product screen
│       │       ├── allProducts.jsx   # Product list screen
│       │       ├── update.jsx        # Update product screen
│       │       └── delete.jsx        # Delete product screen
│       └── package.json    # Expo app dependencies and scripts
└── README.md
```

## Technology

- **Backend:** Node.js, Express, and Multer
- **Frontend:** Expo, React Native, and Expo Router
- **Image selection/upload:** Expo ImagePicker, Expo FileSystem, and multipart form data

## How it works

The frontend screens send requests to the backend:

| Action | Method and endpoint | Request data |
| --- | --- | --- |
| Add product | `POST /api/add` | Multipart form fields `name`, `version`, and `id`; optional file field `image` |
| List products | `GET /api/allProducts` | No request body |
| Update product | `PUT /api/update` | Multipart field `id`, optional `name` and `version`, and optional file field `image` |
| Delete product | `DELETE /api/delete` | JSON body containing `id` |

The backend keeps products in an in-memory array. Uploaded image files are held in memory by Multer, converted to base64 data URLs, and stored on the corresponding product. The list endpoint returns the product records, including the image data URL, which the frontend can display directly.

**Data is temporary:** products and their images are lost when the backend process stops or restarts. This project does not use a database or persistent file storage.

The backend accepts JPEG, PNG, WebP, and GIF uploads, with a configured maximum file size of 5 MB. Add requests require a non-empty product ID, name, and version; IDs must be unique. Updates require an existing ID and at least one non-empty name, version, or image change.

## Requirements

- Node.js and npm
- A phone and computer on the same Wi-Fi/network for local phone testing

## Setup and run

Open two terminals from the repository root.

### 1. Start the backend

```powershell
cd .\BackEnd
npm install
npm run dev
```

The API listens on port `40`.

### 2. Configure the frontend API address

The frontend intentionally leaves `API_BASE_URL` empty so that each person cloning the repository can configure it for their environment. Set the base URL in these screen files before running the app:

- `frontEnd/displayProducts/src/app/index.jsx`
- `frontEnd/displayProducts/src/app/allProducts.jsx`
- `frontEnd/displayProducts/src/app/update.jsx`
- `frontEnd/displayProducts/src/app/delete.jsx`

Use the URL of the machine running the backend, including its port, for example:

```js
const API_BASE_URL = "http://192.168.1.25:40";
```

Replace the example address with the backend computer's actual address. For phone testing, use the computer's LAN IPv4 address, not `localhost`; `localhost` on the phone refers to the phone itself. Ensure the phone and computer can communicate on the network and that the computer's firewall permits inbound connections to port `40`.

### 3. Start the Expo app

```powershell
cd .\frontEnd\displayProducts
npm install
npx expo start
```

Follow the Expo CLI instructions to open the project on a device or emulator. The backend must remain running while using the app.

## API behavior

- Successful add requests return `201` and a JSON message with the created product.
- Successful list requests return `200` with a JSON object containing a `products` array.
- Successful updates return `200`; unknown product IDs return `404`.
- Successful deletes return `200`; unknown product IDs return `404`.
- Invalid input returns a client error with a JSON `message`. Upload errors, including unsupported image types and files exceeding the size limit, are handled by the backend error middleware.

## Notes

- The API base URL is intentionally not preconfigured; update it on all four frontend screens for your environment.
- A LAN address is suitable for local development only. It may change and should not be used as a public production API address.
- The upload MIME type is checked by the server, but MIME metadata alone is not a full verification of file contents. Production use should add stronger file validation, persistent storage, and appropriate security controls.
