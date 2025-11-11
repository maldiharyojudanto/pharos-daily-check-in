import chalk from "chalk"

async function loginKan(address, signature, invitecode="") {
    const url = `https://api.pharosnetwork.xyz/user/login?address=${address}&signature=${signature}&invite_code=${invitecode}`

    const headers = {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'authorization': 'Bearer null',
        'content-length': '0',
        'origin': 'https://testnet.pharosnetwork.xyz',
        'priority': 'u=1, i',
        'referer': 'https://testnet.pharosnetwork.xyz/',
        'sec-ch-ua': '"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-site',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36'
    }

    while(true) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: headers
            })

            if(!response.ok) {
                throw new Error(`${response.status} ${response.statusText}`)
            }

            return await response.json()
        } catch (err) {
            // console.log(chalk.red(`❌ Error to login: ${err.message}`))
        }
    }
}

export { loginKan }