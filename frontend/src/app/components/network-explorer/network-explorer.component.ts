import { Component, ElementRef, OnInit, ViewChild, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Network, DataSet } from 'vis-network/standalone';

@Component({
  selector: 'app-network-explorer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './network-explorer.component.html',
  styleUrls: ['./network-explorer.component.css']
})
export class NetworkExplorerComponent implements OnInit {
  @ViewChild('networkContainer', { static: true }) networkContainer!: ElementRef;
  
  dentistId: string = 'D1';
  hops: number = 3;
  loading: boolean = false;
  error: string | null = null;
  network: any;
  emptyState: boolean = false;

  selectedNodeDetails: any = null;
  selectedEdgeDetails: any = null;

  specialtyColors: Record<string, any> = {
    'General': { bg: '#E0F2F1', border: '#0E7C7B' },
    'Orthodontist': { bg: '#E3E8F0', border: '#16233F' },
    'Periodontist': { bg: '#FDF3E3', border: '#E8A33D' },
    'Oral Surgeon': { bg: '#FBEBE9', border: '#D9584B' },
    'Endodontist': { bg: '#F1F5F9', border: '#64748B' },
    'Prosthodontist': { bg: '#F1F5F9', border: '#64748B' },
    'Pediatric': { bg: '#E0E7FF', border: '#4F46E5' }
  };

  constructor(private apiService: ApiService, private ngZone: NgZone) {}

  ngOnInit(): void {
    // We could load an initial graph or wait for user to hit search
  }

  getSpecialtyKeys() {
    return Object.keys(this.specialtyColors);
  }

  loadNetwork() {
    if (!this.dentistId) return;
    
    this.loading = true;
    this.error = null;
    this.emptyState = false;
    this.selectedNodeDetails = null;
    this.selectedEdgeDetails = null;

    this.apiService.getReferralNetwork(this.dentistId, this.hops).subscribe({
      next: (data) => {
        this.loading = false;
        
        if (!data || !data.nodes || data.nodes.length === 0) {
          this.emptyState = true;
          if (this.network) {
            this.network.destroy();
            this.network = null;
          }
          return;
        }

        setTimeout(() => {
          try {
            this.renderGraph(data);
          } catch (e: any) {
            this.error = "Graph Render Error: " + e.message;
            console.error("Graph Render Error:", e);
          }
        }, 100); // Wait 100ms for layout to settle
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load network.';
        console.error(err);
      }
    });
  }

  computeHops(data: any): Map<string, number> {
    const hopMap = new Map<string, number>();
    const startNode = data.nodes.find((n: any) => n.properties.id === this.dentistId);
    if (!startNode) return hopMap;
    
    hopMap.set(startNode.id, 0);
    const adjList = new Map<string, string[]>();
    for (const link of data.links) {
      if (!adjList.has(link.startNodeId)) adjList.set(link.startNodeId, []);
      adjList.get(link.startNodeId)!.push(link.endNodeId);
    }
    
    const queue = [startNode.id];
    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentHops = hopMap.get(current)!;
      const neighbors = adjList.get(current) || [];
      for (const n of neighbors) {
        if (!hopMap.has(n)) {
          hopMap.set(n, currentHops + 1);
          queue.push(n);
        }
      }
    }
    return hopMap;
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.replace('Dr. ', '').replace('د. ', '').trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  renderGraph(data: any) {
    if (!this.networkContainer?.nativeElement) return;
    const container = this.networkContainer.nativeElement;
    
    if (container.clientHeight === 0) {
      container.style.height = '600px';
    }

    const hopMap = this.computeHops(data);

    const nodes = new DataSet(data.nodes.map((n: any) => {
      const isStart = n.properties.id === this.dentistId;
      const spec = n.properties.specialty || 'General';
      const colors = this.specialtyColors[spec] || { bg: '#f8fafc', border: '#94a3b8' };
      const hopsCount = hopMap.has(n.id) ? hopMap.get(n.id) : '?';
      const hopText = isStart ? 'Source' : `Hop ${hopsCount}`;
      const initials = this.getInitials(n.properties.name);

      return {
        id: n.id,
        label: `${initials}\n\n*${n.properties.name || n.id}*\n${spec}\n${hopText}`,
        title: `Dentist: ${n.properties.name}`,
        shape: 'circularImage',
        image: `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='${encodeURIComponent(colors.bg)}'/%3E%3Ctext x='50' y='55' font-family='sans-serif' font-size='40' font-weight='bold' text-anchor='middle' alignment-baseline='middle' fill='${encodeURIComponent(colors.border)}'%3E${initials}%3C/text%3E%3C/svg%3E`,
        size: isStart ? 35 : 25,
        color: {
          border: colors.border,
          background: colors.bg,
          highlight: { border: '#16233F', background: colors.bg }
        },
        font: { 
          color: '#1f2937', 
          size: 14, 
          face: 'Inter, sans-serif', 
          multi: true 
        },
        borderWidth: isStart ? 4 : 2,
        shadow: isStart ? { enabled: true, color: 'rgba(14,124,123,0.4)', size: 15 } : false,
        rawProperties: n.properties
      };
    }));

    const edges = new DataSet(data.links.map((l: any) => ({
      id: l.id,
      from: l.startNodeId,
      to: l.endNodeId,
      label: l.properties.reason || '',
      arrows: 'to',
      font: { 
        align: 'horizontal', 
        color: '#16233F', 
        background: '#ffffff', 
        strokeWidth: 1, 
        strokeColor: '#e2e8f0',
        size: 12, 
        face: 'Inter, sans-serif',
        vadjust: -10 
      },
      color: { color: '#0E7C7B', highlight: '#E8A33D', hover: '#E8A33D' },
      width: 2,
      rawProperties: l.properties
    })));

    const graphData: any = { nodes, edges };
    const options: any = {
      interaction: {
        hover: true,
        tooltipDelay: 200,
        zoomView: true,
        dragView: true
      },
      layout: {
        hierarchical: {
          enabled: true,
          direction: 'LR',
          sortMethod: 'directed',
          levelSeparation: 300,
          nodeSpacing: 150
        }
      },
      edges: {
        width: 2,
        smooth: {
          type: 'cubicBezier'
        }
      },
      physics: {
        enabled: false
      }
    };

    if (this.network) {
      this.network.destroy();
    }
    this.network = new Network(container, graphData, options);

    this.network.on('click', (params: any) => {
      this.ngZone.run(() => {
        if (params.nodes.length > 0) {
          const nodeId = params.nodes[0];
          const nodeData = nodes.get(nodeId) as any;
          this.selectedNodeDetails = nodeData?.rawProperties;
          
          if (params.edges.length > 0) {
            const edgeId = params.edges[0];
            const edgeData = edges.get(edgeId) as any;
            this.selectedEdgeDetails = edgeData?.rawProperties;
          } else {
            this.selectedEdgeDetails = null;
          }
        } else {
          this.selectedNodeDetails = null;
          this.selectedEdgeDetails = null;
        }
      });
    });
  }

  closePanel() {
    this.selectedNodeDetails = null;
    this.selectedEdgeDetails = null;
  }

  zoomIn() {
    if (this.network) {
      const scale = this.network.getScale();
      this.network.moveTo({ scale: scale * 1.5, animation: true });
    }
  }

  zoomOut() {
    if (this.network) {
      const scale = this.network.getScale();
      this.network.moveTo({ scale: scale / 1.5, animation: true });
    }
  }

  resetView() {
    if (this.network) {
      this.network.fit({ animation: true });
    }
  }
}
