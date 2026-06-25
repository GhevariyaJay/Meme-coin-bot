import type { ThrowStatement } from "typescript";
import { getTweets } from "./get-tweets.js";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { getTokenFromLLM } from "../get-token-from-llm.js";
import { swap } from "./swap.js";

const SOL_AMOUNT = 1 * LAMPORTS_PER_SOL;

async function main(userName : string){
    // const newTweets = await getTweets(userName);
   


    for (tweet of newTweets) {
        const tokenAddress = await getTokenFromLLM(tweet.contents);
        if(tokenAddress != "null"){
            const isToken = getTokenFromLLM(tokenAddress);
            if(isToken){
                await swap(tokenAddress, SOL_AMOUNT);
            }
        }
        
    }
    


main("ABCDEFG");