import { Connection, Transaction, VersionedTransaction, sendAndConfirmTransaction } from "@solana/web3.js";
import { NATIVE_MINT, getAssociatedTokenAddress, createTransferInstruction } from "@solana/spl-token";
import axios from "axios";
import { API_URLS } from "@raydium-io/raydium-sdk-v2";
import bs58 from "bs58";

const isV0Tx = true;
const connection = new Connection(process.env.RPC_URL);
const owner = new Keypair.fromSecretKey(bs58.decode(process.env.PRIVATE_KEY));

const slippage = 5;

export async function swap(tokenAddress: string, amount: number): Promise<void> {

    const { data } = await axios.get<{
        id: string;
        success: boolean;
        data: {
            default: {
                vh: number; h: number; m: number }}}>(`${API_URLS.BASE_HOST}${API_URLS.PRIORITY_FEE}`)
    }

    const { data: swapResponse } = await axios.get(
        `${
            API_URLS.SWAP_HOST
        }/compute/swap-base-in?inputMint=${NATIVE_MINT}&outputMint=${tokenAddress}&amountIn=${amount}&slippageBps=${
            slippage * 100}&txVersion=V0`;
    );

    const { data: swapTransaction } = await axios.post<{
        id: string;
        version: string;
        success: boolean;
        data: { transaction: string }[]
    }>(
        `${
            API_URLS.SWAP_HOST
        }/transaction/swap-base-in`, {
            computeUnitPriceMicroLamports: String(data.data.default.h),
            swapResponse,
            txVersion: 'V0',
            wallet: owner.publicKey.toBase58(),
            warpSol: true,
            unwarapSol: false,
            // inputAccout: undefined,
            // outputAccout: outputTokenAcc?.toBase58(),

        }

    );

    const allTxBuf = swapTransaction.data.map((tx)=> Buffer.from(tx.transaction, 'base64'));
    const allTransactions = allTxBuf.map((txBuf) => isV0Tx? VersionedTransaction.deserialize(txBuf));

    let idx = 0;
    
                for (const tx of allTransactions){
                    idx++
                    const transaction = tx as VersionedTransaction;
                    transaction.sign([owner]);
                    const txId = await connection.sendTransaction(tx as VersionedTransaction, {skipPreflight: true});
                    const { lastValidBlockHeight, blockhash } = await connection.getLatestBlockhash({
                        commitment: "finalized",
                    });
                    console.log(`${idx} transaction sent, txId: ${txId}, waiting for confirmation...`);
                    await connection.confirmTransaction({ blockhash, lastValidBlockHeight, signature: txId }, "confirmed");
                    console.log(`${idx} transaction confirmed, txId: ${txId}`);
            }

    



    
