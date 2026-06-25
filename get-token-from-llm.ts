import OpenAI from "openai";
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY

});
export async function getTokenFromLLM(contents: string): Promise<string> {
    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        store: true,
        messages: [
            {
                role: "system",
                content: "You are an AI agent that needs to tell me if this tweet is about a solana token.Return me either the address of the solana tken, or return me null if you can not find a solan token address in this teet. Only return if it says it is a bull post."
            },
            {
                role: "user",
                content: contents
            }
        ]}
    )
    
        return completion.choices[0].message?.content || "No token found";

}