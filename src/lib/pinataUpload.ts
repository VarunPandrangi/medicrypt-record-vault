export async function uploadToIPFS(file: File) {
    const JWT = process.env.NEXT_PUBLIC_PINATA_JWT;
    if (!JWT) throw new Error("Missing JWT token");
  
    const formData = new FormData();
    formData.append("file", file);
  
    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${JWT}`,
      },
      body: formData,
    });
  
    if (!res.ok) {
      throw new Error("Failed to upload file to Pinata");
    }
  
    const data = await res.json();
    return data; // contains IpfsHash, PinSize, Timestamp
  }
  