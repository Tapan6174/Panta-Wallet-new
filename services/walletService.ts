import { ethers } from 'ethers';
import { Account, Network, Transaction } from '../types';

export class WalletService {
  static generateMnemonic(): string {
    const entropy = ethers.randomBytes(16); // 128 bits = 12 words
    return ethers.Mnemonic.entropyToPhrase(entropy);
  }

  static validateMnemonic(mnemonic: string): boolean {
    return ethers.Mnemonic.isValidMnemonic(mnemonic);
  }

  private static formatBalance(balance: string): string {
    const num = parseFloat(balance);
    if (isNaN(num) || num === 0) return "0";
    let formatted = num.toFixed(8).replace(/\.?0+$/, "");
    if (formatted === "." || formatted === "") return "0";
    return formatted;
  }

  static async getAccountsFromMnemonic(
    mnemonic: string,
    count: number = 3,
    network: Network,
    onlyIndex?: number,
    fetchBalance: boolean = true // Optimized: allow skipping balance fetch
  ): Promise<Account[]> {
    const provider = network.rpcUrl ? new ethers.JsonRpcProvider(network.rpcUrl, undefined, {
      staticNetwork: true
    }) : null;
    
    const mnemonicObj = ethers.Mnemonic.fromPhrase(mnemonic);
    const accounts: Account[] = [];

    const startIndex = onlyIndex !== undefined ? onlyIndex : 0;
    const endIndex = onlyIndex !== undefined ? onlyIndex + 1 : count;

    for (let i = startIndex; i < endIndex; i++) {
      const derivationPath = `m/44'/60'/0'/0/${i}`;
      const wallet = ethers.HDNodeWallet.fromMnemonic(mnemonicObj, derivationPath);
      
      let balanceStr = "0";
      if (fetchBalance && provider) {
        try {
          const balanceBigInt = await provider.getBalance(wallet.address);
          balanceStr = this.formatBalance(ethers.formatEther(balanceBigInt));
        } catch (err) {
          console.warn(`Balance fetch failed for ${wallet.address} on ${network.name}`);
        }
      }

      accounts.push({
        address: wallet.address,
        privateKey: wallet.privateKey,
        path: derivationPath,
        balance: balanceStr,
        index: i
      });
    }

    return accounts;
  }

  static async getTransactions(address: string, network: Network): Promise<Transaction[]> {
    try {
      const explorerApiMap: Record<number, string> = {
        1: 'https://eth.blockscout.com/api/v2',
        137: 'https://polygon.blockscout.com/api/v2',
        56: 'https://bsc.blockscout.com/api/v2',
        1329: 'https://sei.blockscout.com/api/v2',
        42220: 'https://celo.blockscout.com/api/v2',
      };

      const baseUrl = explorerApiMap[network.chainId];
      if (!baseUrl) return [];

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000); 
      const response = await fetch(`${baseUrl}/addresses/${address}/transactions`, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });
      clearTimeout(timeoutId);

      if (!response.ok) return [];
      const data = await response.json();
      if (!data.items) return [];

      return data.items.map((item: any) => {
        const fromAddr = item.from?.hash || '0x000...';
        const toAddr = item.to?.hash || '0x000...';
        const isSend = fromAddr.toLowerCase() === address.toLowerCase();
        return {
          hash: item.hash,
          from: fromAddr,
          to: toAddr,
          value: ethers.formatEther(item.value || "0"),
          symbol: network.symbol,
          timestamp: new Date(item.timestamp).getTime(),
          type: isSend ? 'send' : 'receive',
          status: (item.result === 'success' || item.status === 'ok') ? 'confirmed' : 'failed'
        };
      });
    } catch (err) {
      return [];
    }
  }

  static async sendTransaction(pk: string, to: string, val: string, net: Network): Promise<string> {
    const provider = new ethers.JsonRpcProvider(net.rpcUrl);
    const wallet = new ethers.Wallet(pk, provider);
    const tx = await wallet.sendTransaction({ to, value: ethers.parseEther(val) });
    return tx.hash;
  }

  static async encrypt(text: string, password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const passwordKey = await window.crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]
    );
    const key = await window.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      passwordKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
    );
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
    
    const result = {
      ciphertext: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      iv: btoa(String.fromCharCode(...iv)),
      salt: btoa(String.fromCharCode(...salt))
    };
    return JSON.stringify(result);
  }

  static async decrypt(vaultStr: string, password: string): Promise<string> {
    const vault = JSON.parse(vaultStr);
    const encoder = new TextEncoder();
    const salt = new Uint8Array(atob(vault.salt).split("").map(c => c.charCodeAt(0)));
    const iv = new Uint8Array(atob(vault.iv).split("").map(c => c.charCodeAt(0)));
    const ciphertext = new Uint8Array(atob(vault.ciphertext).split("").map(c => c.charCodeAt(0)));

    const passwordKey = await window.crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]
    );
    const key = await window.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      passwordKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
    );

    const decrypted = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
    return new TextDecoder().decode(decrypted);
  }
}