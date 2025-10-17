"""
Advanced research tools for the multi-agent research framework
"""

import requests
import json
from datetime import datetime, timedelta
from typing import List, Dict, Any
import pandas as pd
from bs4 import BeautifulSoup
import os

class ResearchTools:
    """Collection of advanced research tools"""
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    def search_academic_databases(self, query: str, databases: List[str] = None) -> Dict[str, Any]:
        """Search academic databases for research papers"""
        if databases is None:
            databases = ['arxiv', 'pubmed', 'scholar']
        
        results = {}
        
        for db in databases:
            try:
                if db == 'arxiv':
                    results[db] = self._search_arxiv(query)
                elif db == 'pubmed':
                    results[db] = self._search_pubmed(query)
                elif db == 'scholar':
                    results[db] = self._search_google_scholar(query)
            except Exception as e:
                results[db] = {'error': str(e)}
        
        return results
    
    def _search_arxiv(self, query: str) -> Dict[str, Any]:
        """Search arXiv for academic papers"""
        base_url = "http://export.arxiv.org/api/query"
        params = {
            'search_query': query,
            'start': 0,
            'max_results': 10,
            'sortBy': 'relevance',
            'sortOrder': 'descending'
        }
        
        response = self.session.get(base_url, params=params)
        response.raise_for_status()
        
        # Parse XML response (simplified)
        soup = BeautifulSoup(response.content, 'xml')
        entries = soup.find_all('entry')
        
        papers = []
        for entry in entries:
            paper = {
                'title': entry.find('title').text.strip(),
                'authors': [author.find('name').text for author in entry.find_all('author')],
                'summary': entry.find('summary').text.strip(),
                'published': entry.find('published').text,
                'link': entry.find('id').text
            }
            papers.append(paper)
        
        return {'papers': papers, 'total': len(papers)}
    
    def _search_pubmed(self, query: str) -> Dict[str, Any]:
        """Search PubMed for medical research papers"""
        # Note: This is a simplified implementation
        # In practice, you'd use the NCBI E-utilities API
        return {'message': 'PubMed search requires API key and proper implementation'}
    
    def _search_google_scholar(self, query: str) -> Dict[str, Any]:
        """Search Google Scholar (simplified)"""
        # Note: This is a placeholder - Google Scholar has anti-bot measures
        return {'message': 'Google Scholar search requires specialized tools'}
    
    def analyze_trends(self, data: List[Dict], time_field: str = 'date') -> Dict[str, Any]:
        """Analyze trends in research data"""
        if not data:
            return {'error': 'No data provided'}
        
        df = pd.DataFrame(data)
        
        # Convert time field to datetime
        if time_field in df.columns:
            df[time_field] = pd.to_datetime(df[time_field])
            df = df.sort_values(time_field)
        
        trends = {
            'total_entries': len(df),
            'date_range': {
                'start': df[time_field].min().isoformat() if time_field in df.columns else None,
                'end': df[time_field].max().isoformat() if time_field in df.columns else None
            },
            'growth_rate': self._calculate_growth_rate(df, time_field),
            'key_insights': self._extract_key_insights(df)
        }
        
        return trends
    
    def _calculate_growth_rate(self, df: pd.DataFrame, time_field: str) -> float:
        """Calculate growth rate over time"""
        if time_field not in df.columns or len(df) < 2:
            return 0.0
        
        # Group by time periods and count
        df['period'] = df[time_field].dt.to_period('M')
        period_counts = df.groupby('period').size()
        
        if len(period_counts) < 2:
            return 0.0
        
        # Calculate growth rate
        first_period = period_counts.iloc[0]
        last_period = period_counts.iloc[-1]
        
        if first_period == 0:
            return 0.0
        
        growth_rate = ((last_period - first_period) / first_period) * 100
        return round(growth_rate, 2)
    
    def _extract_key_insights(self, df: pd.DataFrame) -> List[str]:
        """Extract key insights from data"""
        insights = []
        
        # Basic statistics
        insights.append(f"Dataset contains {len(df)} entries")
        
        # Column analysis
        if 'title' in df.columns:
            avg_title_length = df['title'].str.len().mean()
            insights.append(f"Average title length: {avg_title_length:.1f} characters")
        
        if 'authors' in df.columns:
            # Count unique authors
            all_authors = []
            for authors_list in df['authors']:
                if isinstance(authors_list, list):
                    all_authors.extend(authors_list)
            unique_authors = len(set(all_authors))
            insights.append(f"Total unique authors: {unique_authors}")
        
        return insights
    
    def generate_research_summary(self, research_data: Dict[str, Any]) -> str:
        """Generate a comprehensive research summary"""
        summary_parts = []
        
        # Add overview
        summary_parts.append("# Research Summary")
        summary_parts.append(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        summary_parts.append("")
        
        # Add findings from each source
        for source, data in research_data.items():
            if 'error' in data:
                summary_parts.append(f"## {source.title()} - Error")
                summary_parts.append(f"Error: {data['error']}")
            else:
                summary_parts.append(f"## {source.title()} - Findings")
                
                if 'papers' in data:
                    summary_parts.append(f"Found {data['total']} papers:")
                    for i, paper in enumerate(data['papers'][:3], 1):  # Show first 3
                        summary_parts.append(f"{i}. **{paper['title']}**")
                        summary_parts.append(f"   Authors: {', '.join(paper['authors'])}")
                        summary_parts.append(f"   Published: {paper['published']}")
                        summary_parts.append("")
        
        return "\n".join(summary_parts)
    
    def export_research_data(self, data: Dict[str, Any], format: str = 'json') -> str:
        """Export research data in specified format"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        
        if format.lower() == 'json':
            filename = f"research_data_{timestamp}.json"
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
            return filename
        
        elif format.lower() == 'csv':
            # Flatten data for CSV export
            flattened_data = []
            for source, source_data in data.items():
                if 'papers' in source_data:
                    for paper in source_data['papers']:
                        flattened_data.append({
                            'source': source,
                            'title': paper['title'],
                            'authors': '; '.join(paper['authors']),
                            'published': paper['published'],
                            'link': paper['link']
                        })
            
            if flattened_data:
                df = pd.DataFrame(flattened_data)
                filename = f"research_data_{timestamp}.csv"
                df.to_csv(filename, index=False)
                return filename
        
        return None

# Example usage
if __name__ == "__main__":
    tools = ResearchTools()
    
    # Example research query
    query = "machine learning supply chain optimization"
    
    print("Searching academic databases...")
    results = tools.search_academic_databases(query)
    
    print("Generating summary...")
    summary = tools.generate_research_summary(results)
    print(summary)
    
    print("Exporting data...")
    filename = tools.export_research_data(results, 'json')
    if filename:
        print(f"Data exported to: {filename}")