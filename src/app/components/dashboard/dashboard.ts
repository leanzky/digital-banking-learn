import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type ArchitectureType = 'legacy' | 'modern';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent {
  // --- Navigation & View State ---
  activeTab = signal<'simulator' | 'theory'>('simulator');
  activeControlTab = signal<'platform' | 'lending' | 'interchange'>('platform');

  // --- Pre-existing State (Keep these) ---
  totalUsers = signal<number>(10000);
  avgDeposit = signal<number>(500);
  netInterestMargin = signal<number>(3.5);
  customerAcquisitionCost = signal<number>(15);
  monthlyChurnRate = signal<number>(2.0);
  architecture = signal<ArchitectureType>('modern');

  // ==========================================
  // --- NEW STATE FOR LENDING & TRANSACTIONS ---
  // ==========================================
  // Percentage of total deposit base deployed into the credit/loan book
  lendingAllocation = signal<number>(70); 
  // Expected loss / default rate on deployed loans (Credit Risk)
  defaultRate = signal<number>(3.0); 
  // Percentage of users actively spending on their bank debit/credit cards
  activeTransactorsPercent = signal<number>(60);
  // Average monthly transaction card spending per active user
  avgMonthlySwipeVolume = signal<number>(150);

  // Constants representing standard digital ecosystem parameters
  interchangeFeeTakeRate = 0.015; // 1.5% industry standard cut per swipe
  avgLoanInterestYield = 0.12;    // 12% Annual Percentage Rate (APR) on digital credit lines

  // --- Pre-existing Computeds (Keep these) ---
  totalDepositBase = computed(() => this.totalUsers() * this.avgDeposit());
  monthlyOperationalOverhead = computed(() => {
    return this.architecture() === 'modern' ? 25000 * 0.6 : 25000;
  });

  // ==========================================
  // --- NEW COMPUTED LENDING & FEE METRICS ---
  // ==========================================
  
  // Total money actively lent out to borrowers
  totalLoanBookSize = computed(() => {
    return this.totalDepositBase() * (this.lendingAllocation() / 100);
  });

  // Gross annual income generated from lending interest rates
  grossAnnualLendingRevenue = computed(() => {
    return this.totalLoanBookSize() * this.avgLoanInterestYield;
  });

  // Annual risk impairment (Expected Loss due to credit defaults)
  annualCreditDefaultLoss = computed(() => {
    return this.totalLoanBookSize() * (this.defaultRate() / 100);
  });

  // Net Annual Lending Revenue after absorbing defaults
  netAnnualLendingRevenue = computed(() => {
    return this.grossAnnualLendingRevenue() - this.annualCreditDefaultLoss();
  });

  // --- Interchange Fee Engine ---
  totalActiveTransactors = computed(() => {
    return this.totalUsers() * (this.activeTransactorsPercent() / 100);
  });

  monthlyInterchangeRevenue = computed(() => {
    const totalMonthlyVolume = this.totalActiveTransactors() * this.avgMonthlySwipeVolume();
    return totalMonthlyVolume * this.interchangeFeeTakeRate;
  });

  annualInterchangeRevenue = computed(() => this.monthlyInterchangeRevenue() * 12);

  // ==========================================
  // --- REVISED OVERALL TOTAL PROFITABILITY ---
  // ==========================================
  // Redefining standard interest spreads to combine with loan book performance and payment fees
  annualInterestRevenue = computed(() => {
    // Leftover un-lent deposits earn base NIM spread
    const conservativeSpreadPool = this.totalDepositBase() - this.totalLoanBookSize();
    const baseSpreadEarnings = conservativeSpreadPool * (this.netInterestMargin() / 100);
    
    return baseSpreadEarnings + this.netAnnualLendingRevenue() + this.annualInterchangeRevenue();
  });

  monthlyInterestRevenue = computed(() => this.annualInterestRevenue() / 12);
  netMonthlyIncome = computed(() => this.monthlyInterestRevenue() - this.monthlyOperationalOverhead());

  // --- Unit Economics Framework ---
  monthlyRevenuePerUser = computed(() => this.monthlyInterestRevenue() / this.totalUsers());
  customerLifetimeValue = computed(() => {
    const churnDecimal = this.monthlyChurnRate() / 100;
    return churnDecimal === 0 ? 0 : this.monthlyRevenuePerUser() / churnDecimal;
  });
  ltvToCacRatio = computed(() => this.customerAcquisitionCost() === 0 ? 0 : this.customerLifetimeValue() / this.customerAcquisitionCost());

  ltvStatus = computed(() => {
    const ratio = this.ltvToCacRatio();
    if (ratio < 1.5) return { label: 'Critical', class: 'badge-danger' };
    if (ratio >= 1.5 && ratio < 3.0) return { label: 'Caution', class: 'badge-warning' };
    return { label: 'Healthy', class: 'badge-success' };
  });
}