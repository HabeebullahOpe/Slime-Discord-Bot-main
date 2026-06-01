const axios = require('axios');

/**
 * Mirror Node Manager
 * Handles rotation between multiple Hedera mirror nodes to avoid rate limits
 * Implements retry logic and intelligent request distribution
 */
class MirrorNodeManager {
  constructor() {
    // Pool of available Hedera mirror nodes
    this.mirrorNodes = [
      'https://mainnet-public.mirrornode.hedera.com',
      'https://mainnet.mirrornode.hedera.com',
      // Add custom mirror node from env if provided
      ...(process.env.HEDERA_MIRROR_NODE_URL ? [process.env.HEDERA_MIRROR_NODE_URL] : [])
    ];

    // Remove duplicates
    this.mirrorNodes = [...new Set(this.mirrorNodes)];

    this.currentIndex = 0;
    this.requestCounts = new Map(); // Track requests per node
    this.lastRequestTime = new Map(); // Track last request time per node
    this.minDelayBetweenRequests = 150; // Minimum ms between requests to same node
    this.maxRetries = 3;

    console.log(`🌐 Mirror Node Manager initialized with ${this.mirrorNodes.length} nodes`);
  }

  /**
   * Get the next mirror node URL using round-robin rotation
   */
  getNextNode() {
    const node = this.mirrorNodes[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.mirrorNodes.length;
    return node;
  }

  /**
   * Wait if needed to respect rate limits for a specific node
   */
  async waitForRateLimit(nodeUrl) {
    const lastRequest = this.lastRequestTime.get(nodeUrl);
    if (lastRequest) {
      const timeSinceLastRequest = Date.now() - lastRequest;
      if (timeSinceLastRequest < this.minDelayBetweenRequests) {
        const waitTime = this.minDelayBetweenRequests - timeSinceLastRequest;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    this.lastRequestTime.set(nodeUrl, Date.now());
  }

  /**
   * Make a GET request with automatic retry and node rotation
   */
  async get(path, params = {}, retryCount = 0) {
    const nodeUrl = this.getNextNode();
    const fullUrl = `${nodeUrl}${path}`;

    try {
      // Wait to respect rate limits
      await this.waitForRateLimit(nodeUrl);

      // Track request count
      const count = this.requestCounts.get(nodeUrl) || 0;
      this.requestCounts.set(nodeUrl, count + 1);

      // Make the request
      const response = await axios.get(fullUrl, {
        params,
        timeout: 10000, // 10 second timeout
        headers: {
          'Accept': 'application/json'
        }
      });

      return response;

    } catch (error) {
      // Handle different error types
      if (error.response) {
        const status = error.response.status;

        // Rate limit or service unavailable - retry with different node
        if ((status === 429 || status === 503) && retryCount < this.maxRetries) {
          console.warn(`⚠️ Mirror node ${nodeUrl} returned ${status}, retrying with different node (attempt ${retryCount + 1}/${this.maxRetries})...`);
          
          // Exponential backoff
          const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
          await new Promise(resolve => setTimeout(resolve, backoffDelay));
          
          return this.get(path, params, retryCount + 1);
        }

        // Other HTTP errors - throw immediately
        throw error;
      }

      // Network errors - retry with different node
      if (retryCount < this.maxRetries) {
        console.warn(`⚠️ Network error with ${nodeUrl}, retrying with different node (attempt ${retryCount + 1}/${this.maxRetries})...`);
        
        const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
        await new Promise(resolve => setTimeout(resolve, backoffDelay));
        
        return this.get(path, params, retryCount + 1);
      }

      // Max retries exceeded
      throw error;
    }
  }

  /**
   * Paginate through all results for a given endpoint
   * Automatically handles pagination and rate limiting
   */
  async paginateAll(initialPath, params = {}, options = {}) {
    const {
      limit = 100,
      maxResults = null,
      onProgress = null,
      progressInterval = 100
    } = options;

    const allResults = [];
    let nextLink = `${initialPath}?limit=${limit}`;
    let totalFetched = 0;

    // Add any additional params to the initial request
    if (Object.keys(params).length > 0) {
      const queryString = new URLSearchParams(params).toString();
      nextLink += `&${queryString}`;
    }

    while (nextLink) {
      try {
        // Extract just the path and query params from nextLink
        const url = new URL(nextLink, 'https://dummy.com');
        const path = url.pathname + url.search;

        const response = await this.get(path);
        const data = response.data;

        // Handle different response formats
        const items = data.nfts || data.tokens || data.transactions || data.balances || [];
        allResults.push(...items);
        totalFetched += items.length;

        // Call progress callback if provided
        if (onProgress && totalFetched % progressInterval === 0) {
          onProgress(totalFetched);
        }

        // Check if we've hit max results limit
        if (maxResults && totalFetched >= maxResults) {
          console.log(`📊 Reached max results limit (${maxResults}), stopping pagination`);
          break;
        }

        // Check for next page
        nextLink = data.links && data.links.next ? data.links.next : null;

        // Add a small delay between pagination requests
        if (nextLink) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }

      } catch (error) {
        console.error(`❌ Error during pagination at ${nextLink}:`, error.message);
        throw error;
      }
    }

    return allResults;
  }

  /**
   * Get statistics about mirror node usage
   */
  getStats() {
    const stats = {};
    for (const [node, count] of this.requestCounts.entries()) {
      stats[node] = count;
    }
    return stats;
  }

  /**
   * Reset statistics
   */
  resetStats() {
    this.requestCounts.clear();
    this.lastRequestTime.clear();
    console.log('📊 Mirror node statistics reset');
  }
}

// Export singleton instance
module.exports = new MirrorNodeManager();

