const { BankAccount, Tutor } = require('../models');
const logger = require('../utils/logger');

class BankAccountController {
  /**
   * POST /api/bank-accounts - Create a new bank account
   */
  async createBankAccount(req, res) {
    try {
      const user = req.user;
      const { 
        bankName, 
        accountType, 
        accountNumber, 
        documentType, 
        documentNumber, 
        beneficiaryEmail,
        isPrimary = false
      } = req.body;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado' 
        });
      }

      // Validate inputs
      if (!bankName || !accountType || !accountNumber || !documentType || !documentNumber || !beneficiaryEmail) {
        return res.status(400).json({ 
          success: false, 
          message: 'Todos los campos son requeridos' 
        });
      }

      // Check if account number already exists for this tutor
      const existingAccount = await BankAccount.findOne({
        where: { 
          tutorId: tutor.id,
          accountNumber,
          isActive: true
        }
      });

      if (existingAccount) {
        return res.status(400).json({ 
          success: false, 
          message: 'Esta cuenta bancaria ya está registrada' 
        });
      }

      // If this is the first account or isPrimary is true, make it primary
      const accountCount = await BankAccount.count({
        where: { tutorId: tutor.id, isActive: true }
      });

      const shouldBePrimary = accountCount === 0 || isPrimary;

      // If setting as primary, unset other primary accounts
      if (shouldBePrimary) {
        await BankAccount.update(
          { isPrimary: false },
          { where: { tutorId: tutor.id } }
        );
      }

      // Create bank account
      const bankAccount = await BankAccount.create({
        tutorId: tutor.id,
        bankName,
        accountType,
        accountNumber,
        documentType,
        documentNumber,
        beneficiaryEmail,
        isPrimary: shouldBePrimary,
        isActive: true
      });

      logger.info('Bank account created', { 
        bankAccountId: bankAccount.id, 
        tutorId: tutor.id,
        userId: user.userId 
      });

      return res.status(201).json({ 
        success: true, 
        message: 'Cuenta bancaria agregada exitosamente',
        data: bankAccount 
      });

    } catch (err) {
      logger.error('Error in BankAccountController.createBankAccount', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error creando cuenta bancaria' 
      });
    }
  }

  /**
   * GET /api/bank-accounts - Get all bank accounts for tutor
   */
  async getBankAccounts(req, res) {
    try {
      const user = req.user;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado' 
        });
      }

      // Get all active bank accounts
      const bankAccounts = await BankAccount.findAll({
        where: { 
          tutorId: tutor.id,
          isActive: true 
        },
        order: [['isPrimary', 'DESC'], ['createdAt', 'DESC']]
      });

      return res.json({ 
        success: true, 
        data: bankAccounts 
      });

    } catch (err) {
      logger.error('Error in BankAccountController.getBankAccounts', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error obteniendo cuentas bancarias' 
      });
    }
  }

  /**
   * GET /api/bank-accounts/primary - Get primary bank account
   */
  async getPrimaryBankAccount(req, res) {
    try {
      const user = req.user;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado' 
        });
      }

      // Get primary bank account
      const primaryAccount = await BankAccount.findOne({
        where: { 
          tutorId: tutor.id,
          isPrimary: true,
          isActive: true 
        }
      });

      if (!primaryAccount) {
        return res.status(404).json({ 
          success: false, 
          message: 'No hay cuenta bancaria principal configurada' 
        });
      }

      return res.json({ 
        success: true, 
        data: primaryAccount 
      });

    } catch (err) {
      logger.error('Error in BankAccountController.getPrimaryBankAccount', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error obteniendo cuenta bancaria principal' 
      });
    }
  }

  /**
   * PUT /api/bank-accounts/:id/primary - Set account as primary
   */
  async setPrimaryBankAccount(req, res) {
    try {
      const user = req.user;
      const { id } = req.params;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado' 
        });
      }

      // Find the bank account
      const bankAccount = await BankAccount.findOne({
        where: { 
          id,
          tutorId: tutor.id,
          isActive: true
        }
      });

      if (!bankAccount) {
        return res.status(404).json({ 
          success: false, 
          message: 'Cuenta bancaria no encontrada' 
        });
      }

      // Unset all other primary accounts
      await BankAccount.update(
        { isPrimary: false },
        { where: { tutorId: tutor.id } }
      );

      // Set this account as primary
      await bankAccount.update({ isPrimary: true });

      logger.info('Primary bank account updated', { 
        bankAccountId: id, 
        tutorId: tutor.id 
      });

      return res.json({ 
        success: true, 
        message: 'Cuenta principal actualizada',
        data: bankAccount 
      });

    } catch (err) {
      logger.error('Error in BankAccountController.setPrimaryBankAccount', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error actualizando cuenta principal' 
      });
    }
  }

  /**
   * DELETE /api/bank-accounts/:id - Delete/deactivate bank account
   */
  async deleteBankAccount(req, res) {
    try {
      const user = req.user;
      const { id } = req.params;

      // Get tutor record
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado' 
        });
      }

      // Find the bank account
      const bankAccount = await BankAccount.findOne({
        where: { 
          id,
          tutorId: tutor.id,
          isActive: true
        }
      });

      if (!bankAccount) {
        return res.status(404).json({ 
          success: false, 
          message: 'Cuenta bancaria no encontrada' 
        });
      }

      // Soft delete - just deactivate
      await bankAccount.update({ isActive: false, isPrimary: false });

      // If this was the primary account, set another as primary
      if (bankAccount.isPrimary) {
        const nextAccount = await BankAccount.findOne({
          where: { 
            tutorId: tutor.id,
            isActive: true 
          },
          order: [['createdAt', 'DESC']]
        });

        if (nextAccount) {
          await nextAccount.update({ isPrimary: true });
        }
      }

      logger.info('Bank account deleted', { 
        bankAccountId: id, 
        tutorId: tutor.id 
      });

      return res.json({ 
        success: true, 
        message: 'Cuenta bancaria eliminada exitosamente' 
      });

    } catch (err) {
      logger.error('Error in BankAccountController.deleteBankAccount', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error eliminando cuenta bancaria' 
      });
    }
  }
}

module.exports = new BankAccountController();
