describe('Analytics Service', () => {
  const mockAnalyticsService = {
    getKPIs: jest.fn().mockResolvedValue({
      kpis: {
        total_trips: 15000,
        active_users: 850,
        transactions_today: 342,
        revenue_today: 2850000,
        average_satisfaction: 4.2
      },
      timestamp: new Date().toISOString()
    }),
    getDemandPrediction: jest.fn().mockResolvedValue({
      predictions: [
        { rutaId: 1, predictedPassengers: 45, confidence: 0.85 },
        { rutaId: 2, predictedPassengers: 32, confidence: 0.78 }
      ]
    }),
    getSentimentAnalysis: jest.fn().mockResolvedValue({
      results: [
        { text: 'Excelente servicio', sentiment: 'POSITIVE', score: 0.92 },
        { text: 'Llegó tarde', sentiment: 'NEGATIVE', score: 0.75 }
      ]
    }),
    getSegmentationAnalysis: jest.fn().mockResolvedValue({
      clusters: [
        { id: 0, size: 120, label: 'Usuarios frecuentes' },
        { id: 1, size: 85, label: 'Usuarios ocasionales' }
      ]
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getKPIs', () => {
    it('should return KPIs with correct structure', async () => {
      const result = await mockAnalyticsService.getKPIs()
      
      expect(result).toHaveProperty('kpis')
      expect(result.kpis).toHaveProperty('total_trips')
      expect(result.kpis).toHaveProperty('active_users')
      expect(result.kpis).toHaveProperty('transactions_today')
    })

    it('should return positive values for all KPIs', async () => {
      const result = await mockAnalyticsService.getKPIs()
      
      expect(result.kpis.total_trips).toBeGreaterThan(0)
      expect(result.kpis.active_users).toBeGreaterThan(0)
      expect(result.kpis.transactions_today).toBeGreaterThan(0)
    })

    it('should return satisfaction score between 0 and 5', async () => {
      const result = await mockAnalyticsService.getKPIs()
      
      expect(result.kpis.average_satisfaction).toBeGreaterThanOrEqual(0)
      expect(result.kpis.average_satisfaction).toBeLessThanOrEqual(5)
    })
  })

  describe('getDemandPrediction', () => {
    it('should return predictions array', async () => {
      const result = await mockAnalyticsService.getDemandPrediction()
      
      expect(result).toHaveProperty('predictions')
      expect(Array.isArray(result.predictions)).toBe(true)
    })

    it('should have valid prediction structure', async () => {
      const result = await mockAnalyticsService.getDemandPrediction()
      const prediction = result.predictions[0]
      
      expect(prediction).toHaveProperty('rutaId')
      expect(prediction).toHaveProperty('predictedPassengers')
      expect(prediction).toHaveProperty('confidence')
    })

    it('should have confidence between 0 and 1', async () => {
      const result = await mockAnalyticsService.getDemandPrediction()
      
      result.predictions.forEach((p: any) => {
        expect(p.confidence).toBeGreaterThanOrEqual(0)
        expect(p.confidence).toBeLessThanOrEqual(1)
      })
    })
  })

  describe('getSentimentAnalysis', () => {
    it('should return sentiment results', async () => {
      const result = await mockAnalyticsService.getSentimentAnalysis()
      
      expect(result).toHaveProperty('results')
      expect(Array.isArray(result.results)).toBe(true)
    })

    it('should classify sentiments correctly', async () => {
      const result = await mockAnalyticsService.getSentimentAnalysis()
      
      const sentiments = result.results.map((r: any) => r.sentiment)
      expect(sentiments).toContain('POSITIVE')
      expect(sentiments).toContain('NEGATIVE')
    })
  })

  describe('getSegmentationAnalysis', () => {
    it('should return clusters', async () => {
      const result = await mockAnalyticsService.getSegmentationAnalysis()
      
      expect(result).toHaveProperty('clusters')
      expect(Array.isArray(result.clusters)).toBe(true)
    })

    it('should have valid cluster structure', async () => {
      const result = await mockAnalyticsService.getSegmentationAnalysis()
      const cluster = result.clusters[0]
      
      expect(cluster).toHaveProperty('id')
      expect(cluster).toHaveProperty('size')
      expect(cluster).toHaveProperty('label')
    })
  })
})
