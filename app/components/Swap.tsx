"use client"
import { ReactNode, useEffect, useState } from "react"
import { SUPPORTED_TOKENS, TokenDetails } from "../lib/tokens"
import { TokenWithbalance } from "../api/hooks/useTokens";
import { PrimaryButton } from "./Button";
import axios from "axios";

interface SwapProps {
    publicKey: string;
    tokenBalances: {
        totalBalance: number;
        tokens: TokenWithbalance[];
    } | null;
}

export function Swap({ publicKey, tokenBalances }: SwapProps) {
    const [baseAsset, setBaseAsset] = useState(SUPPORTED_TOKENS[0]);
    const [quoteAsset, setQuoteAsset] = useState(SUPPORTED_TOKENS[1]);
    const [baseAmount, setBaseAmount] = useState<string>();
    const [quoteAmount, setQuoteAmount] = useState<string>();
    const [fetchingQuote, setFetchingQuote] = useState(false);
    const [quoteResponse, setQuoteResponse] = useState(null);

    useEffect(() => {
        if (!baseAmount) return;
        
        setFetchingQuote(true);
        const amount = Number(baseAmount) * (10 ** baseAsset.decimals);
        
        axios
            .get(`https://quote-api.jup.ag/v6/quote?inputMint=${baseAsset.mint}&outputMint=${quoteAsset.mint}&amount=${amount}&slippageBps=50`)
            .then(res => {
                const output = (Number(res.data.outAmount) / (10 ** quoteAsset.decimals)).toString();
                setQuoteAmount(output);
                setQuoteResponse(res.data);
            })
            .finally(() => setFetchingQuote(false));
    }, [baseAsset, quoteAsset, baseAmount]);

    const swapTokens = () => {
        const temp = baseAsset;
        setBaseAsset(quoteAsset);
        setQuoteAsset(temp);
    };

    const handleSwap = async () => {
        try {
            const res = await axios.post("/api/swap", { quoteResponse });
            alert(res.data.txnId ? "Swap completed!" : "Swap failed");
        } catch (e) {
            alert("Error sending transaction");
        }
    };

    const baseBalance = tokenBalances?.tokens.find(t => t.name === baseAsset.name)?.balance;

    return (
        <div className="p-12 bg-slate-50">
            <h2 className="text-2xl font-bold pb-4">Swap Tokens</h2>
            
            <SwapInputRow
                title="You pay:"
                amount={baseAmount}
                onAmountChange={setBaseAmount}
                selectedToken={baseAsset}
                onSelect={setBaseAsset}
                topBorder
                subtitle={`Balance: ${baseBalance || 0} ${baseAsset.name}`}
            />
            
            <div className="flex justify-center">
                <button
                    onClick={swapTokens}
                    className="cursor-pointer rounded-full w-10 h-10 border absolute mt-[-20px] bg-white flex justify-center pt-2"
                >
                    <SwapIcon />
                </button>
            </div>
            
            <SwapInputRow
                title="You receive"
                amount={quoteAmount}
                selectedToken={quoteAsset}
                onSelect={setQuoteAsset}
                disabled
                loading={fetchingQuote}
                bottomBorder
            />
            
            <div className="flex justify-end pt-4">
                <PrimaryButton onClick={handleSwap}>Swap</PrimaryButton>
            </div>
        </div>
    );
}

interface SwapInputRowProps {
    title: string;
    selectedToken: TokenDetails;
    onSelect: (asset: TokenDetails) => void;
    amount?: string;
    onAmountChange?: (value: string) => void;
    disabled?: boolean;
    loading?: boolean;
    subtitle?: string;
    topBorder?: boolean;
    bottomBorder?: boolean;
}

function SwapInputRow({
    title,
    selectedToken,
    onSelect,
    amount,
    onAmountChange,
    disabled,
    loading,
    subtitle,
    topBorder,
    bottomBorder,
}: SwapInputRowProps) {
    const borderClass = `${
        topBorder ? "rounded-t-xl" : ""
    } ${bottomBorder ? "rounded-b-xl" : ""}`;

    return (
        <div className={`border flex justify-between p-6 ${borderClass}`}>
            <div>
                <div className="text-xs font-semibold mb-1">{title}</div>
                <AssetSelector selectedToken={selectedToken} onSelect={onSelect} />
                {subtitle && <div className="text-slate-500 pt-1 text-sm">{subtitle}</div>}
            </div>
            <input
                disabled={disabled}
                onChange={(e) => onAmountChange?.(e.target.value)}
                placeholder="0"
                type="text"
                className="bg-slate-50 p-6 outline-none text-4xl"
                dir="rtl"
                value={loading ? "Loading" : amount || ""}
            />
        </div>
    );
}

function AssetSelector({ selectedToken, onSelect }: { selectedToken: TokenDetails; onSelect: (asset: TokenDetails) => void; }) {
    return (
        <select
            onChange={(e) => {
                const token = SUPPORTED_TOKENS.find(t => t.name === e.target.value);
                if (token) onSelect(token);
            }}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5 w-24"
        >
            {SUPPORTED_TOKENS.map(token => (
                <option key={token.name} value={token.name}>
                    {token.name}
                </option>
            ))}
        </select>
    );
}

function SwapIcon() {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-6">
    <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
    </svg>
}