import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs/promises';
import { AnimalService } from './animal.service';
import logger from '@/utils/logger';
import env from '@/config/env';

export class PDFService {
  private static browser: puppeteer.Browser | null = null;

  static async initBrowser(): Promise<puppeteer.Browser> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      });
    }
    return this.browser;
  }

  static async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  static async generateAnimalHistoryPDF(animalId: string, userId: string): Promise<Buffer> {
    try {
      logger.info(`Generating PDF for animal ${animalId}`);

      // Get animal data with all related information
      const animal = await AnimalService.getAnimalById(animalId, userId);

      // Generate HTML content
      const htmlContent = this.generateAnimalHistoryHTML(animal);

      // Create PDF from HTML
      const browser = await this.initBrowser();
      const page = await browser.newPage();

      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
      });

      await page.close();

      logger.info(`PDF generated successfully for animal ${animalId}`);
      return pdfBuffer;

    } catch (error) {
      logger.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }

  private static generateAnimalHistoryHTML(animal: any): string {
    const formatDate = (date: string | Date) => {
      return new Date(date).toLocaleDateString('pt-BR');
    };

    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(amount);
    };

    return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Histórico do Animal - ${animal.name}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          background: #fff;
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 3px solid #2c3e50;
        }

        .header h1 {
          color: #2c3e50;
          font-size: 28px;
          margin-bottom: 10px;
        }

        .header p {
          color: #7f8c8d;
          font-size: 14px;
        }

        .animal-info {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
          border-left: 5px solid #3498db;
        }

        .animal-info h2 {
          color: #2c3e50;
          margin-bottom: 15px;
          font-size: 22px;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
        }

        .info-label {
          font-weight: bold;
          color: #34495e;
          font-size: 12px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .info-value {
          color: #2c3e50;
          font-size: 14px;
        }

        .section {
          margin-bottom: 30px;
          page-break-inside: avoid;
        }

        .section-title {
          color: #2c3e50;
          font-size: 20px;
          margin-bottom: 15px;
          padding-bottom: 8px;
          border-bottom: 2px solid #ecf0f1;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }

        .table th,
        .table td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #ecf0f1;
          font-size: 13px;
        }

        .table th {
          background-color: #34495e;
          color: white;
          font-weight: bold;
          text-transform: uppercase;
          font-size: 11px;
        }

        .table tr:nth-child(even) {
          background-color: #f8f9fa;
        }

        .no-data {
          text-align: center;
          color: #7f8c8d;
          font-style: italic;
          padding: 20px;
        }

        .footer {
          margin-top: 40px;
          text-align: center;
          color: #7f8c8d;
          font-size: 12px;
          border-top: 1px solid #ecf0f1;
          padding-top: 20px;
        }

        @media print {
          .section {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Histórico do Animal</h1>
        <p>Relatório gerado em ${formatDate(new Date())}</p>
      </div>

      <div class="animal-info">
        <h2>Informações do Animal</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Nome</span>
            <span class="info-value">${animal.name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Raça</span>
            <span class="info-value">${animal.breed?.name || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Sexo</span>
            <span class="info-value">${animal.sex === 'male' ? 'Macho' : 'Fêmea'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Data de Nascimento</span>
            <span class="info-value">${animal.birthDate ? formatDate(animal.birthDate) : 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Pai</span>
            <span class="info-value">${animal.father || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Mãe</span>
            <span class="info-value">${animal.mother || 'N/A'}</span>
          </div>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Tratamentos</h3>
        ${animal.treatments && animal.treatments.length > 0 ? `
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Observações</th>
              </tr>
            </thead>
            <tbody>
              ${animal.treatments.map((treatment: any) => `
                <tr>
                  <td>${formatDate(treatment.date)}</td>
                  <td>${treatment.treatmentType?.name || 'N/A'}</td>
                  <td>${treatment.notes || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<div class="no-data">Nenhum tratamento registrado</div>'}
      </div>

      <div class="section">
        <h3 class="section-title">Reproduções</h3>
        ${animal.reproductions && animal.reproductions.length > 0 ? `
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Garanhão</th>
                <th>Égua</th>
                <th>Data Prevista</th>
                <th>Data Real</th>
              </tr>
            </thead>
            <tbody>
              ${animal.reproductions.map((reproduction: any) => `
                <tr>
                  <td>${formatDate(reproduction.date)}</td>
                  <td>${reproduction.reproductionType?.name || 'N/A'}</td>
                  <td>${reproduction.stallion || '-'}</td>
                  <td>${reproduction.mare || '-'}</td>
                  <td>${reproduction.expectedDate ? formatDate(reproduction.expectedDate) : '-'}</td>
                  <td>${reproduction.actualDate ? formatDate(reproduction.actualDate) : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<div class="no-data">Nenhuma reprodução registrada</div>'}
      </div>

      <div class="section">
        <h3 class="section-title">Premiações</h3>
        ${animal.awards && animal.awards.length > 0 ? `
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Título</th>
                <th>Posição</th>
                <th>Local</th>
                <th>Descrição</th>
              </tr>
            </thead>
            <tbody>
              ${animal.awards.map((award: any) => `
                <tr>
                  <td>${formatDate(award.date)}</td>
                  <td>${award.title}</td>
                  <td>${award.position || '-'}</td>
                  <td>${award.location || '-'}</td>
                  <td>${award.description || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<div class="no-data">Nenhuma premiação registrada</div>'}
      </div>

      <div class="footer">
        <p>Relatório gerado pelo Sistema Hand Horse API</p>
        <p>© ${new Date().getFullYear()} - Todos os direitos reservados</p>
      </div>
    </body>
    </html>
    `;
  }

  static async testPDFGeneration(): Promise<Buffer> {
    try {
      logger.info('Testing PDF generation');

      const testHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Test PDF</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #2c3e50; }
          </style>
        </head>
        <body>
          <h1>PDF Test</h1>
          <p>This is a test PDF generated at ${new Date().toISOString()}</p>
          <p>If you can see this, PDF generation is working correctly!</p>
        </body>
        </html>
      `;

      const browser = await this.initBrowser();
      const page = await browser.newPage();

      await page.setContent(testHTML);

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
      });

      await page.close();

      logger.info('Test PDF generated successfully');
      return pdfBuffer;

    } catch (error) {
      logger.error('Error generating test PDF:', error);
      throw new Error('Failed to generate test PDF');
    }
  }
}
