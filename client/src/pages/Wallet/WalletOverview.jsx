import React from "react";
import { Link } from "react-router-dom";
import useMyTransactions from "../../hooks/useMyTransactions";
import TransactionItem from "./TransactionItem";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonList } from "../../components/common/Skeleton";

const WalletOverview = () => {
  const { transactions, loading, error, reload } = useMyTransactions();
  const pending = transactions.filter((t) => t.status === "pending").length;

  return (
    <>
      <div className="kx-wallet-actions">
        <Link to="/wallet/deposit" className="btn btn-primary btn-lg">
          <i className="fas fa-arrow-down me-2" aria-hidden="true"></i>Deposit
        </Link>
        <Link to="/wallet/withdraw" className="btn btn-outline-secondary btn-lg">
          <i className="fas fa-arrow-up me-2" aria-hidden="true"></i>Withdraw
        </Link>
      </div>

      {pending > 0 && (
        <div className="kx-banner is-closed mb-3" role="status">
          <i className="fas fa-hourglass-half" aria-hidden="true"></i>
          <div>
            <strong>
              {pending} request{pending > 1 ? "s" : ""} waiting for approval
            </strong>
            <div className="small">Deposits and withdrawals are reviewed by an admin, usually within 24 hours.</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 mb-0">Recent activity</h2>
            {transactions.length > 0 && (
              <Link to="/wallet/history" className="small">
                See all
              </Link>
            )}
          </div>

          {loading ? (
            <SkeletonList rows={3} />
          ) : error ? (
            <EmptyState
              icon="fas fa-wifi"
              title="Couldn't load your activity"
              action={{ label: "Try again", onClick: reload }}
            />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon="fas fa-wallet"
              title="No transactions yet"
              message="Add funds to your wallet to start betting."
              action={{ label: "Make a deposit", to: "/wallet/deposit" }}
            />
          ) : (
            <ul className="kx-txn-list">
              {transactions.slice(0, 5).map((t) => (
                <TransactionItem key={t._id} txn={t} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default WalletOverview;
