export interface Account {
  address: string;
  privateKey: string;
  path: string;
  balance: string;
  index: number;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  symbol: string;
  timestamp: number;
  type: 'send' | 'receive';
  status: 'confirmed' | 'pending' | 'failed';
}

export interface WalletState {
  mnemonic: string | null;
  accounts: Account[];
  activeAccountIndex: number;
  network: Network;
  transactions: Transaction[];
  theme: 'light' | 'dark';
}

export interface Network {
  name: string;
  rpcUrl: string;
  chainId: number;
  symbol: string;
  explorerUrl: string;
  isAll?: boolean;
}

export const NETWORKS: Network[] = [
  {
    name: "All Networks",
    rpcUrl: "",
    chainId: 0,
    symbol: "MULT",
    explorerUrl: "",
    isAll: true
  },
  {
    name: "Ethereum Mainnet",
    rpcUrl: "https://eth.llamarpc.com",
    chainId: 1,
    symbol: "ETH",
    explorerUrl: "https://etherscan.io"
  },
  {
    name: "Polygon Mainnet",
    rpcUrl: "https://polygon.llamarpc.com",
    chainId: 137,
    symbol: "POL",
    explorerUrl: "https://polygonscan.com"
  },
  {
    name: "Binance Smart Chain",
    rpcUrl: "https://binance.llamarpc.com",
    chainId: 56,
    symbol: "BNB",
    explorerUrl: "https://bscscan.com"
  },
  {
    name: "Sei Mainnet",
    rpcUrl: "https://evm-rpc.sei-apis.com",
    chainId: 1329,
    symbol: "SEI",
    explorerUrl: "https://seitrace.com"
  },
  {
    name: "Celo Mainnet",
    rpcUrl: "https://forno.celo.org",
    chainId: 42220,
    symbol: "CELO",
    explorerUrl: "https://celoscan.io"
  }
];
