/**
 * Thin wrappers around the StarInk Soroban contract.
 * Each function builds + submits a transaction via Freighter.
 */
import {
  Contract,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { sorobanServer, networkPassphrase } from "./client";
import { CONTRACT_ID } from "@/constants";
import type { Book, Listing, RoyaltySplits } from "@/types";

const contract = new Contract(CONTRACT_ID);

async function submitTx(
  sourceAddress: string,
  operation: xdr.Operation,
  signTx: (xdr: string) => Promise<string>
) {
  const account = await sorobanServer.getAccount(sourceAddress);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase,
  })
    .addOperation(operation)
    .setTimeout(30)
    .build();

  const prepared = await sorobanServer.prepareTransaction(tx);
  const signed = await signTx(prepared.toXDR());
  const result = await sorobanServer.sendTransaction(
    TransactionBuilder.fromXDR(signed, networkPassphrase)
  );
  return result;
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getBook(bookId: string): Promise<Book> {
  const result = await sorobanServer.simulateTransaction(
    new TransactionBuilder(
      await sorobanServer.getAccount(
        "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN"
      ),
      { fee: BASE_FEE, networkPassphrase }
    )
      .addOperation(
        contract.call("get_book", nativeToScVal(bookId, { type: "string" }))
      )
      .setTimeout(30)
      .build()
  );
  if ("result" in result) {
    return scValToNative(result.result.retval) as Book;
  }
  throw new Error("Failed to fetch book");
}

export async function getListings(): Promise<Listing[]> {
  const result = await sorobanServer.simulateTransaction(
    new TransactionBuilder(
      await sorobanServer.getAccount(
        "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN"
      ),
      { fee: BASE_FEE, networkPassphrase }
    )
      .addOperation(contract.call("get_listings"))
      .setTimeout(30)
      .build()
  );
  if ("result" in result) {
    return scValToNative(result.result.retval) as Listing[];
  }
  return [];
}

// ─── Write ────────────────────────────────────────────────────────────────────

export async function mintBook(
  author: string,
  illustrator: string,
  splits: RoyaltySplits,
  metadataUri: string,
  signTx: (xdr: string) => Promise<string>
) {
  return submitTx(
    author,
    contract.call(
      "mint_book",
      nativeToScVal(author, { type: "address" }),
      nativeToScVal(illustrator, { type: "address" }),
      nativeToScVal(splits),
      nativeToScVal(metadataUri, { type: "string" })
    ),
    signTx
  );
}

export async function purchaseBook(
  buyer: string,
  bookId: string,
  signTx: (xdr: string) => Promise<string>
) {
  return submitTx(
    buyer,
    contract.call(
      "purchase_book",
      nativeToScVal(bookId, { type: "string" }),
      nativeToScVal(buyer, { type: "address" })
    ),
    signTx
  );
}

export async function proveOwnership(
  reader: string,
  bookId: string,
  signature: string,
  signTx: (xdr: string) => Promise<string>
) {
  return submitTx(
    reader,
    contract.call(
      "prove_ownership",
      nativeToScVal(bookId, { type: "string" }),
      nativeToScVal(signature, { type: "string" })
    ),
    signTx
  );
}
