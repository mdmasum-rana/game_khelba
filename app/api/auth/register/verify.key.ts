const isVerified = (apiKey: string)=>{
    const verifyKey = [process.env.API_KEY];
   return apiKey && verifyKey?.includes(apiKey)
}

export default isVerified