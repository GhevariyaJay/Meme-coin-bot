import axios from "axios";

const TWEET_MAX_TIME_MS = 60*60*1000

interface Tweet {
    content: string;
    id: string;
    createdAt: string;
}
export async function getTweets(username: string): Promise<Tweet[]> {

    let confing = {
        method: 'get',
        maxBodyLength: Infinity,
        url: process.env.URL,
        headers: { 
            'x-rapidapi-host': process.env.RAPID_API_HOST,
            'x-rapidapi-key': process.env.RAPID_API_KEY
        }
    };

    const response = await axios.request(confing)
   
        
        const timelineResponse = response.data.data.user_result.timeline_response.timeline.instructions.filter((x : any) => x._typename === "TimelineAddEntries");
        console.log(timelineResponse[0].entries[0].content.content.tweetResult);
        const tweets : Tweet[] = [];
         timelineResponse[0].entries.map((x : any) => ({
            try{

                //Adjust the path according to API response structure...
                tweets.push({
                    content : x.content.content.tweetResult.result.core.user_result.legacy.description.full_text ?? x.content.content.tweetResult.result.core.user_result.legacy.description,
                    id: x.content.content.tweetResult.result.core.user_result.result.legacy.id_str,
                    createdAt: x.content.tweetResult.result.core.result.created_at,
                })
            } catch (e) {
                
            }
           
        }
        ));
    
        
    return tweets.filter(x => new Date(x.createdAt).getTime()> Date.now() - TWEET_MAX_TIME_MS);

    }
    
    
