import { Web3 } from "web3";

async function getSignature(web3Provide, pkey) {
    const message = 'pharos'

    const sign = web3Provide.eth.accounts.sign(message, pkey)

    return sign.signature
}

export { getSignature }