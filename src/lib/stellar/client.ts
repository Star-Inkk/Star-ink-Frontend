import { SorobanRpc, Networks } from "@stellar/stellar-sdk";
import { SOROBAN_RPC, NETWORK } from "@/constants";

/** Singleton Soroban RPC server instance */
export const sorobanServer = new SorobanRpc.Server(SOROBAN_RPC, {
  allowHttp: NETWORK === "testnet",
});

export const networkPassphrase =
  NETWORK === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;
