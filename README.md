# StarInk

[![Soroban Contract CI](https://github.com/your-org/starink/actions/workflows/contract-ci.yml/badge.svg)](https://github.com/your-org/starink/actions/workflows/contract-ci.yml)

Decentralized e-book publishing platform on Stellar — instant royalty splits, tokenized ownership, and a secondary marketplace for digital books.

## Overview

StarInk is a blockchain-native publishing platform that mirrors the experience of Amazon KDP while eliminating its limitations. Authors upload books as on-chain digital assets, smart contracts automate royalty distribution to co-authors and illustrators at the moment of sale, and readers can resell books they no longer need — with perpetual royalties flowing back to creators automatically.

Stellar is the backbone: fees of $0.00001 per transaction mean a $4.99 children's e-book remains profitable, built-in fiat on/off ramps let everyday users pay by credit card without touching crypto, and Soroban smart contracts handle minting, purchases, splits, and secondary sales with predictable, auditable logic.

## Features

- **Book Tokenization**: Every uploaded book is minted as a unique on-chain asset linked to its file on IPFS/Arweave
- **Instant Royalty Splits**: Smart contract splits payment between author, illustrator, and platform at the moment of purchase — no 60-day waits
- **Secondary Marketplace**: Readers can resell digital books; perpetual royalties flow back to creators on every resale
- **Gated Content / DRM**: Readers must prove token ownership before the frontend decrypts and serves book content
- **Fiat-Friendly Payments**: Stripe/credit card payments settle as USDC on-chain — no crypto exchange required
- **Passkey / Email Auth**: Users log in with Google or email; a Stellar wallet is generated silently behind the scenes
- **Rich E-Reader**: Polished web reader supporting high-resolution illustrations, double-page spreads, and heavy media formats
- **PWA-First Mobile**: Mobile-optimized Progressive Web App avoids App Store restrictions on crypto purchases

## Architecture

```mermaid
graph TB
    subgraph Users
        A[Author / Illustrator]
        R[Reader / Buyer]
        ADM[Platform Admin]
    end

    subgraph Frontend["Frontend (Next.js + TailwindCSS)"]
        UP[Upload Dashboard]
        MP[Marketplace / Browse]
        RD[E-Reader]
        AUTH[Auth — Passkeys / Web3Auth]
    end

    subgraph Payments["Payment Layer"]
        STRIPE[Stripe / Credit Card]
        USDC[Stellar USDC]
    end

    subgraph Contract["Smart Contracts (Soroban / Rust)"]
        MINT[book_mint.rs — Tokenize book asset]
        BUY[purchase.rs — Buy & split royalties]
        RESELL[secondary.rs — Resale + perpetual royalties]
        DRM[drm.rs — Token-gated access proofs]
    end

    subgraph Storage["Decentralized Storage"]
        IPFS[IPFS / Arweave via Pinata]
    end

    subgraph Stellar["Stellar Network"]
        LEDGER[Ledger]
        USDC_TOKEN[USDC Token Contract]
    end

    A -->|upload manuscript + metadata| UP
    UP -->|store file| IPFS
    IPFS -->|content hash| MINT
    MINT -->|mint book token| LEDGER

    R -->|browse & buy| MP
    MP -->|credit card| STRIPE
    STRIPE -->|settle USDC| BUY
    BUY -->|split: author / illustrator / platform| USDC_TOKEN
    USDC_TOKEN --> LEDGER

    R -->|resell book token| MP
    MP --> RESELL
    RESELL -->|perpetual royalty| USDC_TOKEN

    R -->|open book| RD
    RD -->|sign ownership proof| DRM
    DRM -->|decrypt & serve| IPFS

    AUTH -->|wallet generation| LEDGER
    ADM -->|fee management| Contract
```

### Core Components

- **book_mint.rs**: Mints a book token, stores IPFS/Arweave content hash, sets royalty split configuration
- **purchase.rs**: Handles primary sales — transfers USDC and splits payment atomically
- **secondary.rs**: Manages resale listings and enforces perpetual royalty payments to original creators
- **drm.rs**: Validates token ownership proofs before granting decrypted content access
- **storage.rs**: Persistent storage for book metadata, ownership records, and royalty configs
- **events.rs**: Event emission for off-chain indexing (new books, purchases, resales)

### Royalty Split Model

Splits are configured per book at mint time and enforced on-chain:

| Recipient    | Primary Sale | Secondary Resale |
|--------------|-------------|-----------------|
| Author       | 75%         | configurable    |
| Illustrator  | 15%         | configurable    |
| Platform     | 10%         | configurable    |

Example: A $10 USDC purchase → $7.50 author, $1.50 illustrator, $1.00 platform. Instant. No intermediary.

## Tech Stack

| Component           | Technology                          | Purpose                                                                 |
|---------------------|-------------------------------------|-------------------------------------------------------------------------|
| Smart Contracts     | Rust + Soroban (Stellar)            | Minting, purchases, secondary sales, automated royalty splits           |
| Frontend            | Next.js + TailwindCSS               | Author dashboard, marketplace, e-reader                                 |
| File Storage        | Arweave / IPFS (via Pinata)         | Permanent storage of ePub/PDF files and high-res illustrations          |
| Wallet / Auth       | Freighter Wallet / Stellar Passkeys | Blockchain auth; Web3Auth for email/Google login with silent wallet gen |
| Payment Gateway     | Stellar USDC + Stripe               | Credit card payments settling as USDC on-chain                          |

## Smart Contract Functions

### Author Functions

- `mint_book(author, illustrator, splits, metadata_uri)` — Tokenize a new book with royalty config
- `update_metadata(book_id, metadata_uri)` — Update book metadata URI (author auth required)
- `list_for_resale(book_id, price)` — List an owned book token on the secondary market

### Reader / Buyer Functions

- `purchase_book(book_id, buyer)` — Buy a book; triggers atomic royalty split (buyer auth required)
- `buy_secondary(listing_id, buyer)` — Purchase from secondary market; triggers perpetual royalty (buyer auth required)
- `prove_ownership(book_id, signature)` — Submit signed proof of token ownership for DRM gating

### Admin Functions

- `initialize(admin, usdc_token, platform_fee_bps)` — One-time contract setup
- `update_platform_fee(fee_bps)` — Adjust platform fee percentage (admin only)
- `withdraw_fees(to)` — Withdraw accumulated platform fees (admin only)
- `pause_contract()` / `unpause_contract()` — Emergency circuit breaker (admin only)

### Query Functions

- `get_book(book_id)` — Retrieve book metadata and royalty config
- `get_owner(book_id)` — Current token holder
- `get_listings()` — Active secondary market listings
- `get_accumulated_fees()` — Platform fees available for withdrawal
- `health()` — On-chain health check

## Book Lifecycle — Sequence Diagram

```mermaid
sequenceDiagram
    actor Author
    actor Reader
    actor Reseller
    participant Contract as StarInk Contract
    participant USDC as USDC Token
    participant Storage as IPFS / Arweave

    rect rgb(235, 245, 255)
        Note over Author,Storage: Publishing flow
        Author->>Storage: upload ePub + cover art
        Storage-->>Author: content_hash (CID)
        Author->>Contract: mint_book(splits, content_hash)
        Contract-->>Author: book_id + token minted
    end

    rect rgb(240, 255, 240)
        Note over Reader,Contract: Primary purchase
        Reader->>USDC: approve(contract, price)
        Reader->>Contract: purchase_book(book_id)
        Contract->>USDC: split transfer → author / illustrator / platform
        Contract-->>Reader: book token transferred
    end

    rect rgb(245, 235, 255)
        Note over Reader,Contract: DRM / reading
        Reader->>Contract: prove_ownership(book_id, signature)
        Contract-->>Reader: proof valid
        Reader->>Storage: fetch encrypted content
        Storage-->>Reader: decrypted book served
    end

    rect rgb(255, 245, 235)
        Note over Reseller,Contract: Secondary sale
        Reseller->>Contract: list_for_resale(book_id, price)
        Reader->>Contract: buy_secondary(listing_id)
        Contract->>USDC: split → reseller (90%) + author royalty (10%)
        Contract-->>Reader: book token transferred
    end
```

## Book Lifecycle — State Machine

All book ownership state is tracked by a single canonical `BookStatus` enum:

```
┌──────────┐
│  Minted  │  ← initial state (token created, available for sale)
└────┬─────┘
     │
     ▼
┌──────────┐
│   Sold   │  ← primary purchase completed, token transferred to reader
└────┬─────┘
     │
     ├──────────────────────┐
     │                      │
     ▼                      ▼
┌──────────┐         ┌──────────┐
│  Listed  │         │  Reading │  (DRM proof verified)
└────┬─────┘         └──────────┘
     │
     ▼
┌──────────┐
│  Resold  │  ← secondary sale completed, perpetual royalty paid (Terminal per cycle)
└──────────┘
```

### Valid Transitions

| From    | To      | Trigger                                              |
|---------|---------|------------------------------------------------------|
| Minted  | Sold    | Reader calls `purchase_book` — USDC split executed   |
| Sold    | Listed  | Owner calls `list_for_resale` with a price           |
| Sold    | Reading | Reader calls `prove_ownership` — DRM gate passed     |
| Listed  | Resold  | Buyer calls `buy_secondary` — perpetual royalty paid |
| Listed  | Sold    | Owner calls `delist` — listing cancelled             |

## Security Features

1. **Token-Gated DRM**: Content is only decrypted after the frontend verifies a signed ownership proof against the on-chain token holder
2. **Atomic Splits**: Royalty distribution and token transfer happen in a single transaction — no partial payouts
3. **Authorization Checks**: All state-changing operations require proper Stellar account authorization
4. **Overflow Protection**: Safe arithmetic throughout all fee and split calculations
5. **Immutable Royalty Config**: Split percentages are locked at mint time and cannot be altered post-publication
6. **Circuit Breaker**: Admin can pause the contract in an emergency without losing state

## Quick Start

### 🚀 Complete Testnet Setup (Recommended)

Get up and running with testnet XLM, USDC, and a full end-to-end publish/buy flow:

**Linux/macOS:**
```bash
./setup-testnet.sh
```

**Windows (PowerShell):**
```powershell
.\setup-testnet.ps1
```

This automated script will:
- Generate and fund test accounts with XLM
- Deploy the StarInk contract and a mock USDC token
- Mint a sample book and run a test purchase
- Save all contract addresses to `.env.local`

**📖 For detailed instructions:** [QUICK_START.md](QUICK_START.md) | [TESTNET_SETUP_GUIDE.md](TESTNET_SETUP_GUIDE.md)

### Contract-Only Deployment

**Linux/macOS:**
```bash
chmod +x deploy.sh
./deploy.sh testnet
```

**Windows (PowerShell):**
```powershell
.\deploy.ps1 -Network testnet
```

### Manual Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Build Smart Contracts

```bash
cd contracts
cargo build --target wasm32-unknown-unknown --release
stellar contract optimize --wasm target/wasm32-unknown-unknown/release/starink.wasm
```

### 3. Deploy to Testnet

```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/starink.optimized.wasm \
  --source deployer \
  --network testnet
```

### 4. Initialize Contract

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source deployer \
  --network testnet \
  -- \
  initialize \
  --admin <ADMIN_ADDRESS> \
  --usdc_token <USDC_TOKEN_ADDRESS> \
  --platform_fee_bps 1000
```

### 5. Run the Frontend

```bash
cp .env.example .env.local
# fill in CONTRACT_ID, USDC_TOKEN_ID, PINATA_API_KEY, etc.
npm run dev
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete deployment instructions.

## How It Works

1. **Author Setup**
   - Connect Freighter wallet
   - Upload manuscript + cover art → stored on IPFS via Pinata
   - Call `mint_book` with royalty splits — token minted on Stellar ledger

2. **Primary Purchase**
   - Reader browses marketplace and clicks "Buy Now"
   - Approves USDC transfer to contract
   - Contract atomically splits payment: author / illustrator / platform
   - Book token transferred to reader's wallet (status: Sold)

3. **DRM / Reading**
   - Reader opens book → signs ownership proof with Freighter
   - Contract validates proof against on-chain token holder
   - Backend issues short-lived decryption key
   - Encrypted content fetched from IPFS and decrypted client-side

4. **Secondary Sale**
   - Reader lists book via `list_for_resale` with a price
   - Buyer calls `buy_secondary` — contract pays reseller 90%, author 10% perpetual royalty
   - Token transferred to new owner

5. **Admin / Fee Management**
   - Admin monitors accumulated platform fees via `get_accumulated_fees`
   - Calls `withdraw_fees` to collect platform revenue
   - Can `pause_contract` / `unpause_contract` as an emergency circuit breaker

## Environment Validation

A script checks that every env variable consumed in source code is present in the corresponding `.env.example` file. CI fails automatically if any are missing.

Run locally:

```bash
node scripts/validate-env-examples.js
```

## Configuration

StarInk uses environment variables for configuration across environments (local, testnet, mainnet).

### Quick Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your values:
   ```bash
   NEXT_PUBLIC_CONTRACT_ID=your_contract_id_here
   NEXT_PUBLIC_USDC_TOKEN=your_usdc_token_here
   NEXT_PUBLIC_NETWORK=testnet
   ```

### Key Configuration Variables

| Variable               | Description                                      |
|------------------------|--------------------------------------------------|
| `NEXT_PUBLIC_CONTRACT_ID` | Deployed StarInk contract address             |
| `NEXT_PUBLIC_USDC_TOKEN`  | USDC token contract address on Stellar        |
| `NEXT_PUBLIC_NETWORK`     | `testnet` or `mainnet`                        |
| `NEXT_PUBLIC_HORIZON_URL` | Stellar Horizon endpoint                      |
| `NEXT_PUBLIC_SOROBAN_RPC` | Soroban RPC endpoint                          |
| `PINATA_API_KEY`          | Pinata API key for IPFS uploads               |
| `PINATA_SECRET`           | Pinata secret                                 |
| `STRIPE_SECRET_KEY`       | Stripe secret for fiat on-ramp                |
| `NEXT_PUBLIC_STRIPE_PK`   | Stripe publishable key                        |
| `PLATFORM_FEE_BPS`        | Platform fee in basis points (default: 1000)  |
| `NEXT_PUBLIC_API_URL`     | Backend API base URL (default: localhost:4000)|

### Documentation

- **[CONFIGURATION.md](CONFIGURATION.md)**: Complete configuration reference
- **[DEPLOYMENT.md](DEPLOYMENT.md)**: Full deployment guide
- **[QUICK_START.md](QUICK_START.md)**: Fastest path to a running testnet instance

## Testing

```bash
# Smart contract tests
cd contracts && cargo test

# Frontend tests
npm run test
```

Contract test coverage includes:
- ✅ Book minting and metadata storage
- ✅ Primary purchase with correct royalty splits
- ✅ Secondary listing and resale with perpetual royalties
- ✅ DRM ownership proof validation
- ✅ Fee accumulation and admin withdrawal
- ✅ Authorization enforcement
- ✅ Pause / unpause circuit breaker
- ✅ Edge cases: zero splits, invalid amounts, unauthorized access

## MVP Scope

The initial testnet MVP focuses on a single end-to-end flow:

1. One author uploads a book → contract mints a token
2. One reader buys the book → payment splits instantly between author, illustrator, and platform
3. Reader proves ownership → frontend serves decrypted content

Everything else (secondary market, fiat on-ramp, PWA reader) ships in subsequent milestones.

## Roadmap

- [x] Book tokenization (mint on Stellar testnet)
- [x] Primary purchase with atomic royalty split
- [ ] Token-gated DRM content delivery
- [ ] Secondary marketplace with perpetual royalties
- [ ] Fiat on-ramp via Stripe → USDC
- [ ] Passkey / Web3Auth email login
- [ ] Polished PWA e-reader for children's books
- [ ] Mainnet launch

## Dependencies

- `soroban-sdk = "25.3.1"` — Soroban smart contract SDK
- `next = "14.2.3"` — React framework
- `@stellar/stellar-sdk = "12.1.0"` — Stellar JS SDK
- `@stellar/freighter-api = "2.0.0"` — Freighter wallet integration

## Error Codes

| Code | Error | Description | Common Cause | Resolution |
|------|-------|-------------|--------------|------------|
| 1 | AlreadyInitialized | Contract already initialized | Calling `initialize` twice | No action needed; contract is ready |
| 2 | NotInitialized | Contract not initialized | Operations before setup | Admin must call `initialize` first |
| 3 | InvalidAmount | Purchase amount must be > 0 | Zero or negative price | Ensure amount is a positive USDC value |
| 4 | InvalidFeeBps | Fee must be 0–10000 bps | Out-of-range fee config | Use a value between 0 and 10000 (e.g. 1000 = 10%) |
| 5 | BookNotFound | Book ID does not exist | Invalid or deleted book_id | Verify the book_id from transaction history |
| 6 | NotOwner | Caller does not hold the book token | Trying to list/read without owning | Check current owner via `get_owner(book_id)` |
| 7 | InvalidSplitConfig | Royalty splits do not sum to 100% | Misconfigured bps at mint | Ensure author + illustrator + platform bps = 10000 |
| 8 | ListingNotFound | Secondary listing ID does not exist | Stale or invalid listing_id | Refresh listings via `get_listings()` |
| 9 | AlreadyListed | Book is already listed for resale | Duplicate `list_for_resale` call | Delist first, then re-list with new price |
| 10 | ContractPaused | Contract is paused | Emergency circuit breaker active | Monitor official channels; wait for admin to unpause |
| 11 | Unauthorized | Caller is not authorized | Wrong account for admin/author op | Confirm you are using the correct Stellar account |
| 12 | InvalidProof | Ownership proof signature is invalid | Tampered or expired signature | Re-sign the ownership message with Freighter |
| 13 | NoFeesToWithdraw | No accumulated platform fees | Withdrawal before any sales | Wait for purchases to accumulate fees |
| 14 | Overflow | Arithmetic overflow in fee/split calc | Extremely large USDC amount | Use amounts within safe u128 range |

## Events

| Event            | Emitted When                                      |
|------------------|---------------------------------------------------|
| `book_minted`    | Author mints a new book token                     |
| `book_sold`      | Primary purchase completed, splits distributed    |
| `book_resold`    | Secondary sale completed, perpetual royalty paid  |
| `listed`         | Book listed on secondary marketplace              |
| `delisted`       | Listing removed by owner                          |
| `fees_withdrawn` | Admin withdraws accumulated platform fees         |

## License

MIT

## Support

- GitHub Issues: [Create an issue](https://github.com/your-org/starink/issues)
- Stellar Discord: https://discord.gg/stellar
- Stellar Developers: https://developers.stellar.org

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Quick checklist:
- All contract tests pass: `cargo test`
- All frontend tests pass: `npm run test`
- New features include tests and updated documentation
- Royalty split logic changes require explicit review
