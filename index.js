import { Web3 } from "web3";
import { getSignature } from "./modules/signature.js";
import { loginKan } from "./modules/login.js";
import { checkIn, getProfile, inviteInfo } from "./modules/user.js";
import chalk from "chalk";
import fs from "fs";
import promptSync from 'prompt-sync';
const prompt = promptSync();

let INVITE_CODE = ""
let HOW_MANY = 0

async function autoDailyReg(invcode) {
    try {
        // read accessToken.txt
        const data = fs.readFileSync('pkey.txt', 'utf-8');
        const pkeys = data.split('\n')

        const web3 = new Web3("https://testnet.dplabs-internal.com")

        for (const pkey of pkeys) {
            if (pkey != "") {
                //wallet
                const wallet = web3.eth.accounts.privateKeyToAccount(pkey)

                // login
                const sign = await getSignature(web3, wallet.privateKey)
                const login = await loginKan(wallet.address, sign, invcode)
                if (login.msg == 'ok') {
                    // user
                    const profile = await getProfile(wallet.address, login.data.jwt)
                    console.log(`\n🔑 EVM address: ${chalk.green(profile.data.user_info.Address)}\n🏆 Total poin: ${chalk.yellow(profile.data.user_info.TotalPoints)}`)

                    console.log('   Sedang melakukan check-in harian...')
                    const check = await checkIn(wallet.address, login.data.jwt)
                    console.log('📑 Status check-in:', check.msg == "already signed in today" ? chalk.red('already check-in today') : chalk.green('success'))

                    const inv = await inviteInfo(wallet.address, login.data.jwt)
                    console.log('🔗 Total invite:', chalk.yellow(inv.data.total))
                    console.log('📊 Invite code:', chalk.green(profile.data.user_info.InviteCode))

                } else {
                    console.log(`❌ Tidak dapat login pada wallet ${wallet.address}`)
                }
            }
        }
    } catch (e) {
        // jika pkey.txt not exist
        if (e.code == 'ENOENT') {
            console.log('📝 Fill the pkey.txt first!');
            fs.writeFileSync('pkey.txt', "0xxxxxxxx\n0xxxxxxxx\netc...")
            process.exit()
        } else {
            throw e
        }
    }
}

async function autoRegOnly(invcode, howmany) {
    const web3 = new Web3("https://testnet.dplabs-internal.com")

    for (let i = 0; i<howmany; i++) {
        const wallet = web3.eth.accounts.create();
        let walletRegistered = []

        console.log(`\n   Sedang generate EVM address ${chalk.yellow(`${Number(i)+1}/${howmany}`)}...`)
        // login
        const sign = await getSignature(web3, wallet.privateKey)
        const login = await loginKan(wallet.address, sign, invcode)
        if (login.msg == 'ok') {
            walletRegistered.push(`${wallet.address}|${wallet.privateKey}`)
            // user
            const profile = await getProfile(wallet.address, login.data.jwt)
            console.log(`🔑 EVM address: ${chalk.green(profile.data.user_info.Address)}\n🏆 Total poin: ${chalk.yellow(profile.data.user_info.TotalPoints)}`)

            console.log('   Sedang melakukan check-in harian...')
            const check = await checkIn(wallet.address, login.data.jwt)
            console.log('📑 Status check-in:', check.msg == "already signed in today" ? chalk.red('already check-in today') : chalk.green('success'))

            const inv = await inviteInfo(wallet.address, login.data.jwt)
            console.log('🔗 Total invite:', chalk.yellow(inv.data.total))
            console.log('📊 Invite code:', chalk.green(profile.data.user_info.InviteCode))
        } else {
            console.log(`❌ Tidak dapat login pada wallet ${wallet.address}`)
        }

        // save address and pkey
        let pkeyRegistered = null
        if (fs.existsSync('pkeyRegistered.txt')) {
            pkeyRegistered = fs.readFileSync('pkeyRegistered.txt', 'utf-8');
        } else {
            fs.writeFileSync('pkeyRegistered.txt', "")
            pkeyRegistered = fs.readFileSync('pkeyRegistered.txt', 'utf-8');
        }
        
        // append token to pkeyRegistered.txt
        for (const pkey of walletRegistered) {
            // console.log(token)
            fs.appendFileSync('pkeyRegistered.txt', `${pkey}\n`)
        }

        console.log(`${chalk.green(`✅ EVM address dan private key disimpan pada pkeyRegistered.txt`)}`)
    }
}

async function main() {
    console.log("🏰 Pharos Daily Login & Register")

    while(true){
        console.log(`\n[1] Auto check-in daily (pkey.txt)\n[2] Auto register only`)
        let userPilih = prompt(`↪ Silakan pilih opsi di atas: `)
        if (userPilih == 1) {
            console.log(`${chalk.green(`🚀 Anda memilih auto check-in daily (pkey.txt)`)}`)
            INVITE_CODE = prompt(`↪ Silakan masukkan invite code (optional): `)
            await autoDailyReg(INVITE_CODE)
            
            console.log(`\nPrivate key sudah diproses semua, silakan cek dan ulangi besok... Good luck~`)
            break
        } else if (userPilih == 2) {
            console.log(`${chalk.green(`🚀 Anda memilih auto register only`)}`)
            INVITE_CODE = prompt(`↪ Silakan masukkan invite code (optional): `)
            while(true) {
                HOW_MANY = prompt(`↪ Berapa jumlah wallet yang ingin dibuat: `)
                if(HOW_MANY>0) {
                    break
                }
            }
            await autoRegOnly(INVITE_CODE, HOW_MANY)

            console.log(`\nPrivate key sudah diproses semua, silakan cek dan ulangi besok... Good luck~`)
            break
        } else {
            console.log(`${chalk.red(`❌ Pilihan anda tidak tersedia`)}`)
            process.exit()
        }
    }

    
}

main()