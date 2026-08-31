import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { companiesApi, type Company } from './companies.api';

export function CompanySwitcher() {
  const { selectedCompanyId, setSelectedCompanyId } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    companiesApi.list().then((list) => {
      setCompanies(list);
      // First load with nothing selected yet — land on the first company
      // rather than leaving every scoped endpoint without a target.
      if (!selectedCompanyId && list.length > 0) {
        setSelectedCompanyId(list[0].id);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const companyId = Number(event.target.value);
    setSelectedCompanyId(companyId);
    // No shared cache to invalidate (no React Query/Redux here) — a full
    // reload is the simplest way to make every already-mounted page
    // refetch under the newly selected company.
    window.location.reload();
  }

  return (
    <select
      className="company-switcher"
      value={selectedCompanyId ?? ''}
      onChange={handleChange}
      aria-label="Viewing company"
    >
      {companies.map((company) => (
        <option key={company.id} value={company.id}>
          {company.name}
        </option>
      ))}
    </select>
  );
}
